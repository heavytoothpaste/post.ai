import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProfile, updateProfile } from "@/lib/store";

const BodySchema = z.object({
  userId: z.string().min(1),
  gmailSummary: z.string().optional(),
  chatgptSummary: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  const profile = getProfile(userId);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json(profile);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { userId, gmailSummary, chatgptSummary } = parsed.data;
  const profile = updateProfile(userId, { gmailSummary, chatgptSummary });
  return NextResponse.json(profile);
}
