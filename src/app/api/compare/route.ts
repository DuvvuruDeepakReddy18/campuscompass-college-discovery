import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCollegesByIds } from "@/lib/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = (url.searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (ids.length < 2) {
    return NextResponse.json({ error: "Choose at least two colleges to compare." }, { status: 400 });
  }

  const user = await getCurrentUser();
  const colleges = await getCollegesByIds(ids, user?.id);
  return NextResponse.json({ colleges });
}
