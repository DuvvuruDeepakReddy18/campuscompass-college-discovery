import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { importCollegeRows } from "@/lib/data";
import { isAdminUser } from "@/lib/data";
import { parseCollegeCsv } from "@/lib/import";
import { enforceRateLimit } from "@/lib/rate-limit";
import { adminImportSchema } from "@/lib/validation";

async function isAuthorized(request: Request, token?: string) {
  const expected = process.env.ADMIN_IMPORT_TOKEN;
  if (expected && (request.headers.get("x-admin-token") === expected || token === expected)) {
    return true;
  }

  const user = await getCurrentUser().catch(() => null);
  return isAdminUser(user);
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "admin:import", { limit: 5, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = adminImportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid import payload." },
      { status: 400 }
    );
  }

  if (!(await isAuthorized(request, parsed.data.token))) {
    return NextResponse.json(
      { error: "Admin login or a valid admin import token is required." },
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
