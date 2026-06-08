import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createDiscussionQuestion, getCollegeBySlug, getCollegeDiscussions } from "@/lib/data";
import { enforceRateLimit } from "@/lib/rate-limit";
import { discussionQuestionSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const college = await getCollegeBySlug(slug);

  if (!college) {
    return NextResponse.json({ error: "College not found." }, { status: 404 });
  }

  const questions = await getCollegeDiscussions(college.id);
  return NextResponse.json({ questions });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const limited = enforceRateLimit(request, "discussion:question", { limit: 10, windowMs: 5 * 60 * 1000 });
  if (limited) return limited;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to ask a question." }, { status: 401 });
  }

  const { slug } = await context.params;
  const college = await getCollegeBySlug(slug, user.id);
  if (!college) {
    return NextResponse.json({ error: "College not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = discussionQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid question." },
      { status: 400 }
    );
  }

  const question = await createDiscussionQuestion(user.id, {
    collegeId: college.id,
    title: parsed.data.title,
    body: parsed.data.body
  });

  return NextResponse.json({ question }, { status: 201 });
}
