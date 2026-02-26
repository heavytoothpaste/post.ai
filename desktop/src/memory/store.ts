import * as fs from "fs";
import * as path from "path";
import type { UserProfile, MemoryItem, RecentFill, Tone } from "../types.js";

const DEFAULT_DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = "store.json";

function getDataDir(): string {
  return process.env.DATA_DIR ?? DEFAULT_DATA_DIR;
}

function getStorePath(): string {
  return path.join(getDataDir(), STORE_FILE);
}

interface StoreData {
  profiles: Record<string, UserProfile>;
}

let memory: Map<string, UserProfile> = new Map();

function load(): void {
  const filePath = getStorePath();
  try {
    if (!fs.existsSync(filePath)) return;
    const raw = fs.readFileSync(filePath, "utf-8");
    const data: StoreData = JSON.parse(raw);
    memory = new Map(Object.entries(data.profiles ?? {}));
  } catch {
    memory = new Map();
  }
}

function save(): void {
  const dir = getDataDir();
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const data: StoreData = { profiles: Object.fromEntries(memory) };
    fs.writeFileSync(getStorePath(), JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Store save failed:", err);
  }
}

function ensureLoaded(): void {
  if (memory.size === 0) load();
}

function ensureUser(userId: string): UserProfile {
  ensureLoaded();
  let profile = memory.get(userId);
  if (!profile) {
    const now = new Date().toISOString();
    profile = {
      userId,
      resume: null,
      gmailSummary: "",
      chatgptSummary: "",
      tone: "concise",
      memories: [],
      recentFills: [],
      createdAt: now,
      updatedAt: now,
    };
    memory.set(userId, profile);
    save();
  }
  return profile;
}

export function getProfile(userId: string): UserProfile | null {
  ensureLoaded();
  return memory.get(userId) ?? null;
}

export function updateProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, "gmailSummary" | "chatgptSummary" | "tone" | "resume">>
): UserProfile {
  const profile = ensureUser(userId);
  if (updates.gmailSummary !== undefined) profile.gmailSummary = updates.gmailSummary;
  if (updates.chatgptSummary !== undefined) profile.chatgptSummary = updates.chatgptSummary;
  if (updates.tone !== undefined) profile.tone = updates.tone;
  if (updates.resume !== undefined) profile.resume = updates.resume;
  profile.updatedAt = new Date().toISOString();
  memory.set(userId, profile);
  save();
  return profile;
}

export function addMemory(userId: string, type: MemoryItem["type"], content: string, source?: string): MemoryItem {
  const profile = ensureUser(userId);
  const item: MemoryItem = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    userId,
    type,
    content,
    source,
    createdAt: new Date().toISOString(),
  };
  profile.memories.push(item);
  profile.updatedAt = new Date().toISOString();
  memory.set(userId, profile);
  save();
  return item;
}

export function addRecentFill(userId: string, question: string, answer: string): void {
  const profile = ensureUser(userId);
  profile.recentFills.push({ question, answer, createdAt: new Date().toISOString() });
  if (profile.recentFills.length > 20) profile.recentFills = profile.recentFills.slice(-20);
  profile.updatedAt = new Date().toISOString();
  memory.set(userId, profile);
  save();
}

const USER_ID_FILE = "userId.json";

export function getOrCreateCurrentUserId(): string {
  const dir = getDataDir();
  const filePath = path.join(dir, USER_ID_FILE);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const data = JSON.parse(raw);
      if (data.userId) return data.userId;
    }
  } catch {}
  const userId = "user_" + Math.random().toString(36).slice(2, 12);
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify({ userId }, null, 2), "utf-8");
  } catch {}
  return userId;
}

export function setCurrentUserId(userId: string): void {
  const dir = getDataDir();
  const filePath = path.join(dir, USER_ID_FILE);
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify({ userId }, null, 2), "utf-8");
  } catch {}
}
