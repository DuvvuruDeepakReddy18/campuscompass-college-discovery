import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { CompareActions } from "@/components/compare-actions";
import { getCurrentUser } from "@/lib/auth";
import { getCollegesByIds } from "@/lib/data";
import { formatCurrencyINR, formatLpa } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const ids = (params.ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 3);
  const user = await getCurrentUser();
  const colleges = ids.length ? await getCollegesByIds(ids, user?.id) : [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        {colleges.length >= 2 ? <CompareActions collegeIds={colleges.map((college) => college.id)} /> : null}
      </div>

      <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
        <h1 className="text-3xl font-semibold text-foreground">College comparison</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Review fees, placements, ratings, admissions, and location side by side.
        </p>

        {colleges.length < 2 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border bg-slate-50 px-6 py-14 text-center">
            <h2 className="text-lg font-semibold text-foreground">Choose two or three colleges first.</h2>
            <p className="mt-2 text-sm text-muted">Use the compare buttons on the discovery page to build a shortlist.</p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr>
                  <th className="w-44 border-b border-border py-3 pr-4 text-xs font-semibold text-muted">Metric</th>
                  {colleges.map((college) => (
                    <th key={college.id} className="border-b border-border py-3 pr-4 align-top">
                      <Link
                        href={`/colleges/${college.slug}`}
                        className="text-base font-semibold text-foreground hover:text-accent"
                      >
                        {college.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {college.city}, {college.state}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <CompareRow label="Rating" values={colleges.map((college) => college.rating.toFixed(1))} />
                <CompareRow label="Annual fees" values={colleges.map((college) => formatCurrencyINR(college.annualFees))} />
                <CompareRow label="Median placement" values={colleges.map((college) => formatLpa(college.medianPackage))} />
                <CompareRow label="Highest placement" values={colleges.map((college) => formatLpa(college.highestPackage))} />
                <CompareRow label="Placement rate" values={colleges.map((college) => `${college.placementRate.toFixed(0)}%`)} />
                <CompareRow label="Exams" values={colleges.map((college) => college.exams.join(", "))} />
                <CompareRow label="Programs" values={colleges.map((college) => college.programs.join(", "))} />
                <CompareRow label="Facilities" values={colleges.map((college) => college.facilities.join(", "))} />
              </tbody>
            </table>
          </div>
        )}
      </section>

      {colleges.length >= 2 ? (
        <section className="mt-5 grid gap-4 md:grid-cols-3">
          {colleges.map((college) => (
            <article key={college.id} className="rounded-lg border border-border bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <h2 className="text-lg font-semibold text-foreground">Best fit signal</h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">
                {college.name} is strongest when your priority is{" "}
                <span className="font-semibold text-foreground">
                  {college.medianPackage >= 15 ? "placement upside" : college.annualFees < 100000 ? "return on investment" : "program breadth"}
                </span>
                .
              </p>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <td className="border-b border-border py-3 pr-4 font-semibold text-foreground">{label}</td>
      {values.map((value, index) => (
        <td key={`${label}-${index}`} className="border-b border-border py-3 pr-4 text-muted">
          {value}
        </td>
      ))}
    </tr>
  );
}
