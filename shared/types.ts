/**
 * Shared types for post.ai (web, desktop, agent).
 */

export type Tone = "concise" | "technical" | "leadership" | "storytelling";

export interface WorkExperience {
  company: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  highlights?: string[];
}

export interface Project {
  name: string;
  description?: string;
  url?: string;
  highlights?: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field?: string;
  start: string;
  end: string;
}

export interface ParsedResume {
  work_experience: WorkExperience[];
  projects: Project[];
  skills: string[];
  education: Education[];
  rawText?: string;
}

export interface UserProfile {
  userId: string;
  resume: ParsedResume | null;
  gmailSummary: string;
  chatgptSummary: string;
  tone: Tone;
  memories: MemoryItem[];
  recentFills: RecentFill[];
  createdAt: string;
  updatedAt: string;
}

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

export interface FillPreviewRequest {
  userId: string;
  question: string;
  fieldContext?: string;
  maxLength?: number;
}

export interface FillPreviewResponse {
  text: string;
  experiencesUsed?: string[];
}
