import { NextResponse } from "next/server";
import { login } from "@/lib/auth";
import { authSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = authSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Email and password are required." },
      { status: 400 }
    );
  }

  try {
    const user = await login(parsed.data.email, parsed.data.password);
    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not sign in." },
      { status: 401 }
    );
  }
}
