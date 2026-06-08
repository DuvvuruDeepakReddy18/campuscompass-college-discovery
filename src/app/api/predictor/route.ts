import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { predictColleges } from "@/lib/data";
import { predictorSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = predictorSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid predictor input." },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const matches = await predictColleges(parsed.data, user?.id);
  return NextResponse.json({ matches });
}
