import express, { Request, Response } from "express";
import cors from "cors";
import { getProfile, updateProfile, addRecentFill } from "../memory/store.js";
import { generateAnswer } from "../agent/generate.js";
import type { UserProfile } from "../types.js";

const PORT = parseInt(process.env.POST_AI_PORT ?? "37421", 10);
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "post.ai" });
});

app.get("/api/profile", (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  if (!userId) return res.status(400).json({ error: "userId required" });
  const profile = getProfile(userId);
  if (!profile) return res.status(404).json({ error: "Profile not found" });
  res.json(profile);
});

app.post("/api/profile", (req: Request, res: Response) => {
  const { userId, gmailSummary, chatgptSummary, tone, resume } = req.body as Partial<UserProfile> & { userId: string };
  if (!userId) return res.status(400).json({ error: "userId required" });
  const profile = updateProfile(userId, { gmailSummary, chatgptSummary, tone, resume });
  res.json(profile);
});

app.post("/api/fill/preview", async (req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY not configured" });

  const { userId, question, fieldContext, maxLength } = req.body as {
    userId: string;
    question: string;
    fieldContext?: string;
    maxLength?: number;
  };
  if (!userId || !question) return res.status(400).json({ error: "userId and question required" });

  const profile = getProfile(userId);
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  try {
    const result = await generateAnswer({
      apiKey,
      profile,
      question,
      fieldContext,
      maxLength,
    });
    res.json(result);
  } catch (err) {
    console.error("generateAnswer error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Generation failed" });
  }
});

app.post("/api/fill/confirm", (req: Request, res: Response) => {
  const { userId, question, answer } = req.body as { userId: string; question: string; answer: string };
  if (!userId || !question || !answer) return res.status(400).json({ error: "userId, question, answer required" });
  addRecentFill(userId, question, answer);
  res.json({ ok: true });
});

export function startServer(): Promise<void> {
  return new Promise((resolve) => {
    app.listen(PORT, "127.0.0.1", () => {
      console.log(`post.ai server http://127.0.0.1:${PORT}`);
      resolve();
    });
  });
}
