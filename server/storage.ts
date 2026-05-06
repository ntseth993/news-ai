import { db } from "./db.js";
import { users, conversations, messages } from "../shared/schema.js";
import { eq, desc } from "drizzle-orm";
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
