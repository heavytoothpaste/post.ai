/**
 * Agent: generate answers from profile + question.
 * Used by desktop server only; no UI imports.
 */

import type { UserProfile, Tone, FillPreviewResponse } from "../shared/types.js";

function buildContext(profile: UserProfile): string {
  const parts: string[] = [];

  if (profile.resume?.work_experience?.length) {
    parts.push(
      "## Work experience\n" +
        profile.resume.work_experience
          .map(
            (w) =>
              `- ${w.title} at ${w.company} (${w.start}–${w.end})${w.description ? ": " + w.description : ""}${w.highlights?.length ? "\n  " + w.highlights.join("\n  ") : ""}`
          )
          .join("\n")
    );
  }
  if (profile.resume?.projects?.length) {
    parts.push(
      "## Projects\n" +
        profile.resume.projects
          .map((p) => `- ${p.name}${p.description ? ": " + p.description : ""}`)
          .join("\n")
    );
  }
  if (profile.resume?.skills?.length) {
    parts.push("## Skills\n" + profile.resume.skills.join(", "));
  }
  if (profile.resume?.education?.length) {
    parts.push(
      "## Education\n" +
        profile.resume.education
          .map((e) => `- ${e.degree}${e.field ? " in " + e.field : ""}, ${e.institution} (${e.start}–${e.end})`)
          .join("\n")
    );
  }
  if (profile.gmailSummary) {
    parts.push("## Gmail / communication context\n" + profile.gmailSummary);
  }
  if (profile.chatgptSummary) {
    parts.push("## ChatGPT / interests & style\n" + profile.chatgptSummary);
  }
  if (profile.memories?.length) {
    parts.push(
      "## Retained memories\n" +
        profile.memories
          .slice(0, 20)
          .map((m) => `- [${m.type}] ${m.content}${m.source ? ` (${m.source})` : ""}`)
          .join("\n")
    );
  }
  if (profile.recentFills?.length) {
    parts.push(
      "## Recent application Q&A\n" +
        profile.recentFills
          .slice(-8)
          .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
          .join("\n\n")
    );
  }

  return parts.length ? parts.join("\n\n") : "No additional context.";
}

function toneInstruction(tone: Tone): string {
  switch (tone) {
    case "concise":
      return "Write in a concise, bullet-friendly style. Short sentences.";
    case "technical":
      return "Use precise, technical language. Include relevant metrics and tools.";
    case "leadership":
      return "Emphasize ownership, impact, and collaboration. Lead with outcomes.";
    case "storytelling":
      return "Use a narrative, conversational tone. One or two short paragraphs.";
    default:
      return "Write in a professional, clear tone.";
  }
}

export interface GenerateOptions {
  apiKey: string;
  profile: UserProfile;
  question: string;
  fieldContext?: string;
  maxLength?: number;
}

export async function generateAnswer(options: GenerateOptions): Promise<FillPreviewResponse> {
  const { apiKey, profile, question, fieldContext, maxLength = 400 } = options;
  const context = buildContext(profile);
  const tone = toneInstruction(profile.tone);

  const systemPrompt = `You are post.ai, an AI that helps a job seeker fill application fields. Use the following facts about the user. Write a truthful, professional answer. Do not make up facts. Output only the text for the field, no quotes or meta-commentary. ${tone}`;

  const userPrompt = `Field question or label: ${question}${fieldContext ? `\nAdditional context: ${fieldContext}` : ""}\n\nUser context:\n${context}\n\nSuggested answer (plain text only):`;

  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      maxOutputTokens: maxLength,
      temperature: 0.5,
    },
  });

  const text = (response.text ?? "").trim();
  const experiencesUsed = profile.resume?.work_experience?.map((w) => `${w.title} at ${w.company}`).slice(0, 3);
  return { text, experiencesUsed };
}
