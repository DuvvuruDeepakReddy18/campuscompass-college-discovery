import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createDiscussionAnswer } from "@/lib/data";
import { enforceRateLimit } from "@/lib/rate-limit";
import { discussionAnswerSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const limited = enforceRateLimit(request, "discussion:answer", { limit: 15, windowMs: 5 * 60 * 1000 });
  if (limited) return limited;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to answer." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = discussionAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid answer." },
      { status: 400 }
    );
  }

  try {
    const answer = await createDiscussionAnswer(user.id, id, parsed.data);
    return NextResponse.json({ answer }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not add answer." },
      { status: 400 }
    );
  }
}
