import { Router } from "express";
import type { Request, Response } from "express";
import OpenAI from "openai";
import * as storage from "./storage.js";
import { ROLE_PROMPTS, ROLE_NAMES } from "./roles.js";

export const apiRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// ─── Auth ───────────────────────────────────────────────────────────────────

apiRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: "All fields required" });
    if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

    const existing = await storage.getUserByEmail(email);
    if (existing) return res.status(400).json({ error: "Email already in use" });

    const existingUsername = await storage.getUserByUsername(username);
    if (existingUsername) return res.status(400).json({ error: "Username already taken" });

    const user = await storage.createUser({ username, email, password });
    (req.session as any).userId = user.id;
    res.status(201).json({ id: user.id, username: user.username, email: user.email, plan: user.plan });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

apiRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    const user = await storage.getUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await storage.verifyPassword(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    (req.session as any).userId = user.id;
    res.json({ id: user.id, username: user.username, email: user.email, plan: user.plan, isAdmin: user.isAdmin });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

apiRouter.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => res.json({ ok: true }));
});

apiRouter.get("/user", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const user = await storage.getUserById(userId);
  if (!user) return res.status(401).json({ error: "User not found" });
  res.json({ id: user.id, username: user.username, email: user.email, plan: user.plan, isAdmin: user.isAdmin });
});

// ─── Conversations ───────────────────────────────────────────────────────────

apiRouter.get("/conversations", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.json([]);
  const convs = await storage.getConversations(userId);
  res.json(convs);
});

apiRouter.post("/conversations", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const { title = "New Conversation", role = "general" } = req.body;
  const conv = await storage.createConversation(userId, title, role);
  res.status(201).json(conv);
});

apiRouter.delete("/conversations/:id", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  await storage.deleteConversation(parseInt(req.params.id), userId);
  res.json({ ok: true });
});

apiRouter.get("/conversations/:id/messages", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const conv = await storage.getConversation(parseInt(req.params.id), userId);
  if (!conv) return res.status(404).json({ error: "Not found" });
  const msgs = await storage.getMessages(conv.id);
  res.json(msgs);
});

// ─── Chat ────────────────────────────────────────────────────────────────────

interface ChatAttachment {
  type: "image" | "file";
  name: string;
  data: string;
  mimeType: string;
}

type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

function buildUserContent(message: string, attachments?: ChatAttachment[]): string | ContentPart[] {
  if (!attachments || attachments.length === 0) return message;

  const parts: ContentPart[] = [];
  if (message?.trim()) parts.push({ type: "text", text: message });

  for (const att of attachments) {
    if (att.type === "image") {
      parts.push({ type: "image_url", image_url: { url: `data:${att.mimeType};base64,${att.data}` } });
    } else {
      try {
        const decoded = Buffer.from(att.data, "base64").toString("utf-8");
        const truncated = decoded.length > 50000 ? decoded.slice(0, 50000) + "\n...[truncated]" : decoded;
        parts.push({ type: "text", text: `\n\n--- File: ${att.name} ---\n${truncated}\n--- End of file ---` });
      } catch {
        parts.push({ type: "text", text: `[Unable to read file: ${att.name}]` });
      }
    }
  }

  if (!message?.trim()) parts.unshift({ type: "text", text: "Please analyze the attached content." });
  return parts;
}

apiRouter.post("/chat", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  const { conversationId, message, role = "general", attachments, chatHistory: guestHistory } = req.body;

  if (!message?.trim() && (!attachments || attachments.length === 0)) {
    return res.status(400).json({ error: "Message or attachment required" });
  }

  const systemPrompt = ROLE_PROMPTS[role] || ROLE_PROMPTS.general;
  const userContent = buildUserContent(message, attachments);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ── Guest mode (no session) ─────────────────────────────────────────────
  if (!userId) {
    const chatHistory = (guestHistory || []) as { role: "user" | "assistant"; content: string }[];
    res.write(`data: ${JSON.stringify({ conversationId: null })}\n\n`);
    try {
      const stream = await openai.chat.completions.create({
        model: "gpt-5.4",
        messages: [
          { role: "system", content: systemPrompt },
          ...chatHistory,
          { role: "user", content: userContent as any },
        ],
        stream: true,
        max_completion_tokens: 8192,
      });
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
      res.write(`data: ${JSON.stringify({ done: true, conversationId: null })}\n\n`);
      res.end();
    } catch (err) {
      console.error(err);
      res.write(`data: ${JSON.stringify({ error: "AI error" })}\n\n`);
      res.end();
    }
    return;
  }

  // ── Logged-in mode ──────────────────────────────────────────────────────
  const user = await storage.getUserById(userId);
  if (!user) {
    res.write(`data: ${JSON.stringify({ error: "User not found" })}\n\n`);
    res.end();
    return;
  }

  // Enforce image upload restriction
  const hasImages = attachments?.some((a: ChatAttachment) => a.type === "image");
  if (hasImages && !user.canUploadImages) {
    res.write(`data: ${JSON.stringify({ error: "Image uploads are disabled for your account. Contact an admin." })}\n\n`);
    res.end();
    return;
  }

  // Enforce prompt limit (per day)
  if (user.promptLimit !== -1) {
    const usedToday = await storage.getUserPromptsToday(userId);
    if (usedToday >= user.promptLimit) {
      res.write(`data: ${JSON.stringify({ error: `Daily prompt limit reached (${user.promptLimit} prompts/day). Contact an admin to increase your limit.` })}\n\n`);
      res.end();
      return;
    }
  }

  let convId = conversationId;
  if (!convId) {
    const title = (message || "File upload").slice(0, 60) + ((message?.length || 0) > 60 ? "..." : "");
    const conv = await storage.createConversation(userId, title, role);
    convId = conv.id;
  } else {
    const conv = await storage.getConversation(convId, userId);
    if (!conv) {
      res.write(`data: ${JSON.stringify({ error: "Conversation not found" })}\n\n`);
      res.end();
      return;
    }
  }

  await storage.addMessage(convId, "user", message || "");

  const history = await storage.getMessages(convId);
  const chatHistory = history.slice(0, -1).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  res.write(`data: ${JSON.stringify({ conversationId: convId })}\n\n`);

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.4",
      messages: [
        { role: "system", content: systemPrompt },
        ...chatHistory,
        { role: "user", content: userContent as any },
      ],
      stream: true,
      max_completion_tokens: 8192,
    });

    let full = "";
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        full += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    await storage.addMessage(convId, "assistant", full);
    if (chatHistory.length === 0) {
      const title = (message || "File analysis").slice(0, 60);
      await storage.updateConversationTitle(convId, title);
    }
    res.write(`data: ${JSON.stringify({ done: true, conversationId: convId })}\n\n`);
    res.end();
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "AI error" })}\n\n`);
    res.end();
  }
});

apiRouter.get("/roles", (_req: Request, res: Response) => {
  res.json(ROLE_NAMES);
});

// ─── Admin ────────────────────────────────────────────────────────────────────

async function requireAdmin(req: Request, res: Response, next: Function) {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const user = await storage.getUserById(userId);
  if (!user?.isAdmin) return res.status(403).json({ error: "Admin access required" });
  next();
}

apiRouter.get("/admin/stats", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const stats = await storage.getAdminStats();
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

apiRouter.get("/admin/users", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const allUsers = await storage.getAllUsers();
    res.json(allUsers.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      plan: u.plan,
      isAdmin: u.isAdmin,
      promptLimit: u.promptLimit,
      canUploadImages: u.canUploadImages,
      createdAt: u.createdAt,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Generic user update — plan, isAdmin, promptLimit, canUploadImages
apiRouter.patch("/admin/users/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = (req.session as any)?.userId;
    const { plan, isAdmin, promptLimit, canUploadImages } = req.body;

    const updates: Record<string, any> = {};
    if (plan !== undefined) {
      const validPlans = ["free", "pro", "team"];
      if (!validPlans.includes(plan)) return res.status(400).json({ error: "Invalid plan" });
      updates.plan = plan;
    }
    if (isAdmin !== undefined) {
      if (id === adminId) return res.status(400).json({ error: "Cannot change your own admin status" });
      updates.isAdmin = Boolean(isAdmin);
    }
    if (promptLimit !== undefined) {
      const limit = parseInt(promptLimit);
      if (isNaN(limit) || limit < -1) return res.status(400).json({ error: "Invalid prompt limit. Use -1 for unlimited." });
      updates.promptLimit = limit;
    }
    if (canUploadImages !== undefined) {
      updates.canUploadImages = Boolean(canUploadImages);
    }

    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "No valid fields to update" });

    const user = await storage.adminUpdateUser(id, updates);
    res.json({ ok: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// Legacy plan-only patch (keep for backwards compat)
apiRouter.patch("/admin/users/:id/plan", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { plan } = req.body;
    const validPlans = ["free", "pro", "team"];
    if (!plan || !validPlans.includes(plan)) return res.status(400).json({ error: "Invalid plan" });
    const user = await storage.adminUpdateUserPlan(id, plan);
    res.json({ ok: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update plan" });
  }
});

apiRouter.delete("/admin/users/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = (req.session as any)?.userId;
    if (id === adminId) return res.status(400).json({ error: "Cannot delete your own account" });
    await storage.adminDeleteUser(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// ─── Payment ─────────────────────────────────────────────────────────────────

apiRouter.post("/upgrade", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });

  const { plan } = req.body;
  const validPlans = ["pro", "team"];
  if (!plan || !validPlans.includes(plan)) {
    return res.status(400).json({ error: "Invalid plan selected" });
  }

  try {
    await storage.updateUserPlan(userId, plan);
    const user = await storage.getUserById(userId);
    (req.session as any).plan = plan;
    res.json({ ok: true, plan, user: { id: user!.id, username: user!.username, email: user!.email, plan: user!.plan } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upgrade plan" });
  }
});
