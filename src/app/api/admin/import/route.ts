import { NextResponse } from "next/server";
import { importCollegeRows } from "@/lib/data";
import { parseCollegeCsv } from "@/lib/import";
import { adminImportSchema } from "@/lib/validation";

function isAuthorized(request: Request, token?: string) {
  const expected = process.env.ADMIN_IMPORT_TOKEN;
  if (!expected && process.env.NODE_ENV !== "production") return true;
  if (!expected) return false;

  return request.headers.get("x-admin-token") === expected || token === expected;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = adminImportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid import payload." },
      { status: 400 }
    );
  }

  if (!isAuthorized(request, parsed.data.token)) {
    return NextResponse.json(
      { error: "Admin import token is not configured or is invalid." },
      { status: 403 }
    );
  }

  try {
    const rows = parseCollegeCsv(parsed.data.csv);
    const result = await importCollegeRows(rows);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not import CSV." },
      { status: 400 }
    );
  }
}
