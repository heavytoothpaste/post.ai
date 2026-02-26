import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProfile, addRecentFill } from "@/lib/store";
import { GoogleGenAI } from "@google/genai";

const BodySchema = z.object({
  userId: z.string().min(1),
  question: z.string().min(1), // label, placeholder, or surrounding context of the field
  maxLength: z.number().optional(),
});

function buildContext(profile: ReturnType<typeof getProfile>): string {
  if (!profile) return "No user context available.";
  const parts: string[] = [];
  if (profile.gmailSummary) {
    parts.push("## Gmail / communication context\n" + profile.gmailSummary);
  }
  if (profile.chatgptSummary) {
    parts.push("## ChatGPT / interests & style\n" + profile.chatgptSummary);
  }
  if (profile.memories.length > 0) {
    parts.push(
      "## Retained memories & activity\n" +
        profile.memories
          .slice(0, 30)
          .map((m) => `- [${m.type}] ${m.content}${m.source ? ` (${m.source})` : ""}`)
          .join("\n")
    );
  }
  if (profile.recentFills && profile.recentFills.length > 0) {
    parts.push(
      "## Recent application Q&A (for consistency)\n" +
        profile.recentFills
          .slice(-10)
          .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
          .join("\n\n")
    );
  }
  return parts.length ? parts.join("\n\n") : "No additional context.";
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 500 }
    );
  }
  const body = await request.json();
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { userId, question, maxLength } = parsed.data;
  const profile = getProfile(userId);
  const context = buildContext(profile);

  const systemPrompt = `You are post.ai, an AI that helps a job seeker fill in application fields. You know the following about the user. Use it to write a concise, professional, and truthful answer. Do not make up facts. If the question is unclear or you lack info, give a short generic but professional response. Output only the text to put in the field, no quotes or explanation.`;

  const userPrompt = `Field question or label: ${question}\n\nUser context:\n${context}\n\nSuggested answer (plain text only):`;

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      maxOutputTokens: maxLength ?? 300,
      temperature: 0.5,
    },
  });

  const text = (response.text ?? "").trim();
  if (text) addRecentFill(userId, question, text);
  return NextResponse.json({ text });
}
