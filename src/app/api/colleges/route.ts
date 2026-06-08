import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { searchColleges } from "@/lib/data";
import { searchParamsSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = searchParamsSchema.safeParse(Object.fromEntries(url.searchParams.entries()));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search filters." }, { status: 400 });
  }

  const user = await getCurrentUser();
  const result = await searchColleges(parsed.data, user?.id);
  return NextResponse.json(result);
}
