import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Star,
  UsersRound
} from "lucide-react";
import { DiscussionPanel } from "@/components/discussion-panel";
import { DetailActions } from "@/components/detail-actions";
import { getCurrentUser } from "@/lib/auth";
import { getCollegeBySlug } from "@/lib/data";
import { formatCurrencyINR, formatLpa, formatRank } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CollegePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const college = await getCollegeBySlug(slug, user?.id);

  if (!college) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <DetailActions collegeId={college.id} initialSaved={college.saved} />
      </div>

      <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-teal-50 px-2 py-1 text-xs font-semibold text-accent">
                {college.type}
              </span>
              <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-muted">
                {college.accreditation}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-foreground sm:text-4xl">{college.name}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{college.overview}</p>
          </div>
          <div className="grid min-w-64 grid-cols-2 gap-3 rounded-lg border border-border bg-slate-50 p-3 text-sm">
            <div>
              <p className="text-xs text-muted">Rating</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-semibold text-foreground">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {college.rating.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Median package</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{formatLpa(college.medianPackage)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Annual fees</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{formatCurrencyINR(college.annualFees)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Placement rate</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{college.placementRate.toFixed(0)}%</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-slate-50 p-3">
            <MapPin className="h-5 w-5 text-accent" />
            <div>
              <p className="text-xs text-muted">Location</p>
              <p className="font-semibold text-foreground">
                {college.city}, {college.state}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-slate-50 p-3">
            <CalendarDays className="h-5 w-5 text-accent" />
            <div>
              <p className="text-xs text-muted">Established</p>
              <p className="font-semibold text-foreground">{college.established}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-slate-50 p-3">
            <Building2 className="h-5 w-5 text-accent" />
            <div>
              <p className="text-xs text-muted">Campus size</p>
              <p className="font-semibold text-foreground">{college.campusSize} acres</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-accent" />
          <h2 className="text-xl font-semibold text-foreground">Verified data sources</h2>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[280px_1fr]">
          <div className="rounded-lg border border-border bg-slate-50 p-3">
            <p className="text-xs text-muted">NIRF 2025 Engineering</p>
            <p className="mt-1 text-lg font-semibold text-foreground">
              {college.nirfRank ? `Rank ${college.nirfRank}` : "Rank-band / official source"}
            </p>
            <p className="mt-2 text-xs text-muted">
              Verified {new Date(college.dataVerifiedAt).toLocaleDateString("en-IN")}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-slate-50 p-3">
            <p className="text-sm leading-6 text-muted">{college.dataNotes}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {college.dataSourceUrls.map((url, index) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-white px-3 text-xs font-semibold text-foreground transition hover:bg-slate-50"
                >
                  Source {index + 1}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground">Courses</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr className="text-xs text-muted">
                  <th className="border-b border-border py-2 pr-4 font-semibold">Program</th>
                  <th className="border-b border-border py-2 pr-4 font-semibold">Duration</th>
                  <th className="border-b border-border py-2 pr-4 font-semibold">Fees</th>
                  <th className="border-b border-border py-2 pr-4 font-semibold">Seats</th>
                </tr>
              </thead>
              <tbody>
                {college.courses.map((course) => (
                  <tr key={course.name}>
                    <td className="border-b border-border py-3 pr-4 font-semibold text-foreground">{course.name}</td>
                    <td className="border-b border-border py-3 pr-4 text-muted">{course.duration}</td>
                    <td className="border-b border-border py-3 pr-4 text-muted">
                      {formatCurrencyINR(course.annualFees)}
                    </td>
                    <td className="border-b border-border py-3 pr-4 text-muted">{course.seats}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-foreground">Cutoffs</h2>
            <div className="mt-4 space-y-3">
              {college.cutoffs.map((cutoff) => (
                <div key={`${cutoff.exam}-${cutoff.program}`} className="rounded-lg border border-border bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-foreground">{cutoff.program}</p>
                    <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-muted">{cutoff.exam}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {cutoff.category} closing rank {formatRank(cutoff.closingRank)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-foreground">Placements</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-slate-50 p-3">
                <p className="text-xs text-muted">Highest</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{formatLpa(college.highestPackage)}</p>
              </div>
              <div className="rounded-lg border border-border bg-slate-50 p-3">
                <p className="text-xs text-muted">Median</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{formatLpa(college.medianPackage)}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {college.topRecruiters.map((recruiter) => (
                <span key={recruiter} className="rounded bg-teal-50 px-2 py-1 text-xs font-semibold text-accent">
                  {recruiter}
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-5 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <UsersRound className="h-5 w-5 text-accent" />
          <h2 className="text-xl font-semibold text-foreground">Reviews</h2>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {college.reviews.map((review) => (
            <article key={review.author} className="rounded-lg border border-border bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-foreground">{review.author}</p>
                <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {review.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">Class of {review.graduationYear}</p>
              <p className="mt-3 text-sm leading-6 text-muted">{review.text}</p>
            </article>
          ))}
        </div>
      </section>

      <DiscussionPanel collegeSlug={college.slug} />
    </main>
  );
}
