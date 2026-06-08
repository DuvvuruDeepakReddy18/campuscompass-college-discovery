import type { CollegeImportRow } from "@/lib/types";

const requiredColumns = [
  "name",
  "city",
  "state",
  "type",
  "overview",
  "established",
  "accreditation",
  "annualFees",
  "rating",
  "medianPackage",
  "highestPackage",
  "placementRate",
  "campusSize",
  "exams",
  "programs",
  "facilities",
  "topRecruiters"
];

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function toNumber(record: Record<string, string>, key: string) {
  const value = Number(record[key]);
  if (!Number.isFinite(value)) {
    throw new Error(`Column ${key} must be numeric.`);
  }
  return value;
}

function toOptionalNumber(record: Record<string, string>, key: string) {
  if (!record[key]) return null;
  return toNumber(record, key);
}

function splitList(value: string) {
  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseCollegeCsv(csv: string): CollegeImportRow[] {
  const rows = parseCsv(csv);
  if (rows.length < 2) return [];

  const headers = rows[0].map((header) => header.trim());
  const missing = requiredColumns.filter((column) => !headers.includes(column));
  if (missing.length) {
    throw new Error(`Missing required columns: ${missing.join(", ")}`);
  }

  return rows.slice(1).map((values) => {
    const record = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    const name = record.name.trim();
    if (!name) throw new Error("Column name is required.");

    return {
      slug: slugify(name),
      name,
      city: record.city.trim(),
      state: record.state.trim(),
      type: record.type.trim() || "Private",
      overview: record.overview.trim(),
      established: toNumber(record, "established"),
      accreditation: record.accreditation.trim(),
      annualFees: toNumber(record, "annualFees"),
      rating: toNumber(record, "rating"),
      medianPackage: toNumber(record, "medianPackage"),
      highestPackage: toNumber(record, "highestPackage"),
      placementRate: toNumber(record, "placementRate"),
      campusSize: toNumber(record, "campusSize"),
      nirfRank: toOptionalNumber(record, "nirfRank"),
      dataVerifiedAt: record.dataVerifiedAt?.trim() || new Date().toISOString(),
      dataSourceUrls: splitList(record.dataSourceUrls ?? ""),
      dataNotes: record.dataNotes?.trim() || "Imported from admin CSV.",
      exams: splitList(record.exams),
      programs: splitList(record.programs),
      facilities: splitList(record.facilities),
      topRecruiters: splitList(record.topRecruiters)
    };
  });
}

export const sampleCollegeCsv = `name,city,state,type,overview,established,accreditation,annualFees,rating,medianPackage,highestPackage,placementRate,campusSize,nirfRank,dataVerifiedAt,dataSourceUrls,dataNotes,exams,programs,facilities,topRecruiters
Demo Institute,Hyderabad,Telangana,Private,Focused engineering college,2001,NAAC A,180000,4.2,8.5,24,82,45,101,2026-06-08T00:00:00.000Z,https://www.nirfindia.org/Rankings/2025/EngineeringRanking150.html|https://example.edu,Imported with NIRF 2025 rank-band and official website reference,JEE Main|TS EAMCET,Computer Science|AI,Labs|Hostels,Infosys|TCS`;
