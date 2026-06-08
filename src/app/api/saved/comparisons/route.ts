import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSavedComparisons, saveComparison } from "@/lib/data";
import { savedComparisonSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to view saved comparisons." }, { status: 401 });
  }

  const comparisons = await getSavedComparisons(user.id);
  return NextResponse.json({ comparisons });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save comparisons." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = savedComparisonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid comparison." },
      { status: 400 }
    );
  }

  try {
    const comparison = await saveComparison(user.id, parsed.data.name, parsed.data.collegeIds);
    return NextResponse.json({ comparison }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save comparison." },
      { status: 400 }
    );
  }
}
