/**
 * Persistent store for user profiles and memory (per-device).
 * Data is saved to data/store.json so it survives restarts (OpenClaw-style local retention).
 */

import fs from "fs";
import path from "path";

export interface MemoryItem {
  id: string;
  userId: string;
  type: "browser" | "gmail" | "chatgpt" | "manual";
  content: string;
  source?: string;
  createdAt: string;
}

export interface RecentFill {
  question: string;
  answer: string;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  gmailSummary: string;
  chatgptSummary: string;
  memories: MemoryItem[];
  recentFills: RecentFill[];
  createdAt: string;
  updatedAt: string;
}

interface StoreData {
  profiles: Record<string, UserProfile>;
}

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let memory: Map<string, UserProfile> = new Map();

function loadFromDisk(): void {
  try {
    if (!fs.existsSync(STORE_PATH)) return;
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const data: StoreData = JSON.parse(raw);
    memory = new Map(Object.entries(data.profiles || {}));
  } catch {
    memory = new Map();
  }
}

function saveToDisk(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const data: StoreData = {
      profiles: Object.fromEntries(memory),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Store save failed:", err);
  }
}

function ensureLoaded(): void {
  if (memory.size === 0) loadFromDisk();
}

function ensureUser(userId: string): UserProfile {
  ensureLoaded();
  let profile = memory.get(userId);
  if (!profile) {
    const now = new Date().toISOString();
    profile = {
      userId,
      gmailSummary: "",
      chatgptSummary: "",
      memories: [],
      recentFills: [],
      createdAt: now,
      updatedAt: now,
    };
    memory.set(userId, profile);
    saveToDisk();
  }
  return profile;
}

export function getProfile(userId: string): UserProfile | null {
  ensureLoaded();
  return memory.get(userId) ?? null;
}

export function updateProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, "gmailSummary" | "chatgptSummary">>
): UserProfile {
  const profile = ensureUser(userId);
  if (updates.gmailSummary !== undefined) profile.gmailSummary = updates.gmailSummary;
  if (updates.chatgptSummary !== undefined) profile.chatgptSummary = updates.chatgptSummary;
  profile.updatedAt = new Date().toISOString();
  memory.set(userId, profile);
  saveToDisk();
  return profile;
}

export function addMemory(
  userId: string,
  type: MemoryItem["type"],
  content: string,
  source?: string
): MemoryItem {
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
  saveToDisk();
  return item;
}

export function addRecentFill(userId: string, question: string, answer: string): void {
  const profile = ensureUser(userId);
  profile.recentFills.push({
    question,
    answer,
    createdAt: new Date().toISOString(),
  });
  const maxRecent = 20;
  if (profile.recentFills.length > maxRecent) {
    profile.recentFills = profile.recentFills.slice(-maxRecent);
  }
  profile.updatedAt = new Date().toISOString();
  memory.set(userId, profile);
  saveToDisk();
}

export function getMemories(userId: string, limit = 100): MemoryItem[] {
  ensureLoaded();
  const profile = memory.get(userId);
  if (!profile) return [];
  return [...profile.memories]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}
