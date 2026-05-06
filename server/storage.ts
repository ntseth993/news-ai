import { db } from "./db.js";
import { users, conversations, messages } from "../shared/schema.js";
import { eq, desc, count, sql, and, gte } from "drizzle-orm";
import type { User, InsertUser, Conversation, Message } from "../shared/schema.js";
import bcrypt from "bcrypt";

export async function createUser(data: InsertUser): Promise<User> {
  const hashed = await bcrypt.hash(data.password, 12);
  const [user] = await db.insert(users).values({ ...data, password: hashed }).returning();
  return user;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
}

export async function getUserByUsername(username: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.username, username));
  return user;
}

export async function getUserById(id: number): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
}

export async function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export async function getConversations(userId: number): Promise<Conversation[]> {
  return db.select().from(conversations).where(eq(conversations.userId, userId)).orderBy(desc(conversations.updatedAt));
}

export async function getConversation(id: number, userId: number): Promise<Conversation | undefined> {
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv || conv.userId !== userId) return undefined;
  return conv;
}

export async function createConversation(userId: number, title: string, role: string): Promise<Conversation> {
  const [conv] = await db.insert(conversations).values({ userId, title, role }).returning();
  return conv;
}

export async function updateConversationTitle(id: number, title: string): Promise<void> {
  await db.update(conversations).set({ title, updatedAt: new Date() }).where(eq(conversations.id, id));
}

export async function deleteConversation(id: number, userId: number): Promise<void> {
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (conv && conv.userId === userId) {
    await db.delete(conversations).where(eq(conversations.id, id));
  }
}

export async function getMessages(conversationId: number): Promise<Message[]> {
  return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
}

export async function addMessage(conversationId: number, role: string, content: string): Promise<Message> {
  const [msg] = await db.insert(messages).values({ conversationId, role, content }).returning();
  return msg;
}

export async function updateUserPlan(id: number, plan: string): Promise<void> {
  await db.update(users).set({ plan }).where(eq(users.id, id));
}

// Count how many user-role messages a user sent today (across all their conversations)
export async function getUserPromptsToday(userId: number): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const userConvs = await db.select({ id: conversations.id }).from(conversations).where(eq(conversations.userId, userId));
  if (userConvs.length === 0) return 0;

  const convIds = userConvs.map(c => c.id);
  const [result] = await db
    .select({ total: count() })
    .from(messages)
    .where(
      and(
        sql`${messages.conversationId} = ANY(${sql`ARRAY[${sql.join(convIds.map(id => sql`${id}`), sql`, `)}]::int[]`})`,
        eq(messages.role, "user"),
        gte(messages.createdAt, startOfDay)
      )
    );
  return Number(result?.total ?? 0);
}

// ─── Admin functions ──────────────────────────────────────────────────────────

export async function getAllUsers(): Promise<User[]> {
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function adminUpdateUserPlan(id: number, plan: string): Promise<User | undefined> {
  const [user] = await db.update(users).set({ plan }).where(eq(users.id, id)).returning();
  return user;
}

export async function adminUpdateUser(
  id: number,
  updates: Partial<{ plan: string; isAdmin: boolean; promptLimit: number; canUploadImages: boolean }>
): Promise<User | undefined> {
  const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
  return user;
}

export async function adminDeleteUser(id: number): Promise<void> {
  await db.delete(users).where(eq(users.id, id));
}

export async function getAdminStats(): Promise<{
  totalUsers: number;
  freeUsers: number;
  proUsers: number;
  teamUsers: number;
  totalConversations: number;
  totalMessages: number;
  adminUsers: number;
}> {
  const [userStats] = await db.select({
    total: count(),
    free: sql<number>`sum(case when plan = 'free' then 1 else 0 end)`,
    pro: sql<number>`sum(case when plan = 'pro' then 1 else 0 end)`,
    team: sql<number>`sum(case when plan = 'team' then 1 else 0 end)`,
    admins: sql<number>`sum(case when is_admin = true then 1 else 0 end)`,
  }).from(users);

  const [convCount] = await db.select({ total: count() }).from(conversations);
  const [msgCount] = await db.select({ total: count() }).from(messages);

  return {
    totalUsers: Number(userStats.total),
    freeUsers: Number(userStats.free),
    proUsers: Number(userStats.pro),
    teamUsers: Number(userStats.team),
    totalConversations: Number(convCount.total),
    totalMessages: Number(msgCount.total),
    adminUsers: Number(userStats.admins),
  };
}

export async function ensureAdminUser(): Promise<void> {
  const existing = await getUserByEmail("seth@gmail.com");
  if (existing) {
    if (!existing.isAdmin) {
      await db.update(users).set({ isAdmin: true }).where(eq(users.id, existing.id));
      console.log("Admin flag set for seth@gmail.com");
    }
    return;
  }
  const hashed = await bcrypt.hash("1234seth", 12);
  await db.insert(users).values({
    username: "seth_admin",
    email: "seth@gmail.com",
    password: hashed,
    plan: "team",
    isAdmin: true,
  });
  console.log("Admin user created: seth@gmail.com");
}
