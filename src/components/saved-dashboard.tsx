"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookmarkCheck, GitCompareArrows, LockKeyhole, Star } from "lucide-react";
import { AuthDialog } from "@/components/auth-dialog";
import { Button } from "@/components/ui/button";
import { formatCurrencyINR, formatLpa } from "@/lib/format";
import type { CollegeSummary, SavedComparison, UserSafe } from "@/lib/types";

export function SavedDashboard() {
  const [user, setUser] = useState<UserSafe | null>(null);
  const [colleges, setColleges] = useState<CollegeSummary[]>([]);
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadSaved(showLoading = true) {
    if (showLoading) setLoading(true);
    const meResponse = await fetch("/api/auth/me");
    const mePayload = await meResponse.json();
    setUser(mePayload.user ?? null);

    if (!mePayload.user) {
      setColleges([]);
      setComparisons([]);
      setLoading(false);
      return;
    }

    const [collegeResponse, comparisonResponse] = await Promise.all([
      fetch("/api/saved/colleges"),
      fetch("/api/saved/comparisons")
    ]);
    const collegePayload = await collegeResponse.json();
    const comparisonPayload = await comparisonResponse.json();
    setColleges(collegePayload.colleges ?? []);
    setComparisons(comparisonPayload.comparisons ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialSaved() {
      const meResponse = await fetch("/api/auth/me");
      const mePayload = await meResponse.json();
      if (cancelled) return;
      setUser(mePayload.user ?? null);

      if (!mePayload.user) {
        setColleges([]);
        setComparisons([]);
        setLoading(false);
        return;
      }

      const [collegeResponse, comparisonResponse] = await Promise.all([
        fetch("/api/saved/colleges"),
        fetch("/api/saved/comparisons")
      ]);
      const collegePayload = await collegeResponse.json();
      const comparisonPayload = await comparisonResponse.json();
      if (cancelled) return;
      setColleges(collegePayload.colleges ?? []);
      setComparisons(comparisonPayload.comparisons ?? []);
      setLoading(false);
    }

    void loadInitialSaved();

    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await loadSaved();
  }

  return (
    <>
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-5 sm:px-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          {user ? (
            <Button variant="ghost" onClick={logout}>
              Sign out
            </Button>
          ) : null}
        </div>

        <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-foreground">Saved decisions</h1>
              <p className="mt-2 text-sm leading-6 text-muted">
                Colleges and comparisons you saved while exploring admission options.
              </p>
            </div>
            {user ? (
              <div className="rounded-lg border border-border bg-slate-50 px-3 py-2 text-sm">
                <p className="font-semibold text-foreground">{user.name}</p>
                <p className="text-muted">{user.email}</p>
              </div>
            ) : null}
          </div>
        </section>

        {!user && !loading ? (
          <section className="mt-5 rounded-lg border border-border bg-white px-6 py-16 text-center shadow-sm">
            <LockKeyhole className="mx-auto h-10 w-10 text-accent" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">Sign in to view saved items.</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
              Your shortlist and comparison snapshots are scoped to your account.
            </p>
            <Button className="mt-5" variant="primary" onClick={() => setAuthOpen(true)}>
              Login or signup
            </Button>
          </section>
        ) : null}

        {user ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_380px]">
            <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <BookmarkCheck className="h-5 w-5 text-accent" />
                <h2 className="text-xl font-semibold text-foreground">Saved colleges</h2>
              </div>

              <div className="mt-4 space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-24 animate-pulse rounded-lg border border-border bg-slate-50" />
                  ))
                ) : colleges.length ? (
                  colleges.map((college) => (
                    <Link
                      key={college.id}
                      href={`/colleges/${college.slug}`}
                      className="block rounded-lg border border-border bg-slate-50 p-4 transition hover:border-teal-200 hover:bg-white"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground">{college.name}</h3>
                          <p className="mt-1 text-sm text-muted">
                            {college.city}, {college.state}
                          </p>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {college.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
                        <span>{formatCurrencyINR(college.annualFees)} annual fees</span>
                        <span>{formatLpa(college.medianPackage)} median package</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center text-sm text-muted">
                    No saved colleges yet.
                  </div>
                )}
              </div>
            </section>

            <aside className="rounded-lg border border-border bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <GitCompareArrows className="h-5 w-5 text-accent" />
                <h2 className="text-xl font-semibold text-foreground">Saved comparisons</h2>
              </div>
              <div className="mt-4 space-y-3">
                {comparisons.length ? (
                  comparisons.map((comparison) => (
                    <Link
                      key={comparison.id}
                      href={`/compare?ids=${comparison.collegeIds.join(",")}`}
                      className="block rounded-lg border border-border bg-slate-50 p-4 transition hover:border-teal-200 hover:bg-white"
                    >
                      <h3 className="font-semibold text-foreground">{comparison.name}</h3>
                      <p className="mt-2 text-sm text-muted">
                        {comparison.collegeIds.length} colleges saved on{" "}
                        {new Date(comparison.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric"
                        })}
                      </p>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
                    No saved comparisons yet.
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : null}
      </main>
      <AuthDialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(nextUser) => {
          setUser(nextUser);
          loadSaved(false);
        }}
      />
    </>
  );
}
