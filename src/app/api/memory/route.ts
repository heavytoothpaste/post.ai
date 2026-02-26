import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addMemory, getMemories } from "@/lib/store";

const PostBodySchema = z.object({
  userId: z.string().min(1),
  type: z.enum(["browser", "gmail", "chatgpt", "manual"]),
  content: z.string().min(1),
  source: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");
  const limit = parseInt(request.nextUrl.searchParams.get("limit") ?? "100", 10);
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  const memories = getMemories(userId, limit);
  return NextResponse.json({ memories });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = PostBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { userId, type, content, source } = parsed.data;
  const memory = addMemory(userId, type, content, source);
  return NextResponse.json(memory);
}
