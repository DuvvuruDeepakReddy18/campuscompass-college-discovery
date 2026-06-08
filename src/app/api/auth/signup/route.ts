import { NextResponse } from "next/server";
import { signUp } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { authSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "auth:signup", { limit: 8, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = authSchema.safeParse(body);

  if (!parsed.success || !parsed.data.name) {
    return NextResponse.json(
      { error: parsed.error?.issues[0]?.message ?? "Name, email, and password are required." },
      { status: 400 }
    );
  }

  try {
    const user = await signUp(parsed.data.name, parsed.data.email, parsed.data.password);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create account." },
      { status: 400 }
    );
  }
}
