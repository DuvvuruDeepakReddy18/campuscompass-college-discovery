import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCollegeBySlug } from "@/lib/data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const user = await getCurrentUser();
  const college = await getCollegeBySlug(slug, user?.id);

  if (!college) {
    return NextResponse.json({ error: "College not found." }, { status: 404 });
  }

  return NextResponse.json({ college });
}
