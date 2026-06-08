import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSavedColleges, toggleSavedCollege } from "@/lib/data";
import { savedCollegeSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to view saved colleges." }, { status: 401 });

  const colleges = await getSavedColleges(user.id);
  return NextResponse.json({ colleges });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save colleges." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = savedCollegeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "College id is required." }, { status: 400 });
  }

  try {
    const result = await toggleSavedCollege(user.id, parsed.data.collegeId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save college." },
      { status: 400 }
    );
  }
}
