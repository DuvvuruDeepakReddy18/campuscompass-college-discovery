"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, GraduationCap, LogOut, Menu, UserRound } from "lucide-react";
import { AuthDialog } from "@/components/auth-dialog";
import { CollegeRow } from "@/components/college-row";
import { CompareTray } from "@/components/compare-tray";
import { FilterPanel, type FilterState } from "@/components/filter-panel";
import { PredictorPanel } from "@/components/predictor-panel";
import { Button } from "@/components/ui/button";
import { formatCurrencyINR, formatLpa } from "@/lib/format";
import type { CollegeSummary, SearchResponse, UserSafe } from "@/lib/types";

const defaultFilters: FilterState = {
  query: "",
  state: "all",
  program: "all",
  exam: "all",
  minRating: "",
  maxFees: "",
  sort: "rating"
};

function buildQuery(filters: FilterState, page: number) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", "6");
  params.set("sort", filters.sort);

  Object.entries(filters).forEach(([key, value]) => {
    if (!value || value === "all" || key === "sort") return;
    params.set(key, value);
  });

  return params.toString();
}

export function HomeApp() {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [selected, setSelected] = useState<CollegeSummary[]>([]);
  const [user, setUser] = useState<UserSafe | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((payload) => setUser(payload.user ?? null))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/colleges?${buildQuery(filters, page)}`, {
          signal: controller.signal
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Could not load colleges.");
        setData(payload);
      } catch (requestError) {
        if ((requestError as Error).name !== "AbortError") {
          setError(requestError instanceof Error ? requestError.message : "Could not load colleges.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [filters, page, user?.id]);

  const metrics = useMemo(() => {
    const colleges = data?.colleges ?? [];
    const avgFees = colleges.length
      ? colleges.reduce((sum, college) => sum + college.annualFees, 0) / colleges.length
      : 0;
    const bestPlacement = colleges.reduce((best, college) => Math.max(best, college.medianPackage), 0);

    return {
      total: data?.total ?? 0,
      avgFees,
      bestPlacement
    };
  }, [data]);

  function updateFilters(next: FilterState) {
    setFilters(next);
    setPage(1);
  }

  function toggleCompare(college: CollegeSummary) {
    setSelected((current) => {
      if (current.some((item) => item.id === college.id)) {
        return current.filter((item) => item.id !== college.id);
      }

      return [...current, college].slice(-3);
    });
  }

  function syncSaved(collegeId: string, saved: boolean) {
    setData((current) => {
      if (!current) return current;
      return {
        ...current,
        colleges: current.colleges.map((college) =>
          college.id === collegeId ? { ...college, saved } : college
        )
      };
    });
    setSelected((current) =>
      current.map((college) => (college.id === collegeId ? { ...college, saved } : college))
    );
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setSelected([]);
  }

  return (
    <>
      <div className="min-h-screen pb-28">
        <header className="sticky top-0 z-20 border-b border-border bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="flex min-w-0 items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="truncate text-lg font-semibold text-foreground">CampusCompass</span>
            </Link>

            <nav className="hidden items-center gap-2 md:flex">
              <Link className="rounded-md px-3 py-2 text-sm font-semibold text-accent" href="/">
                Explore
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-semibold text-muted hover:text-foreground" href="/saved">
                Saved
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-semibold text-muted hover:text-foreground" href="/admin/import">
                Import
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <Button
                className="lg:hidden"
                size="icon"
                variant="secondary"
                aria-label="Open filters"
                title="Open filters"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="hidden max-w-40 truncate text-sm font-semibold text-foreground sm:block">
                    {user.name}
                  </span>
                  <Button size="icon" variant="ghost" aria-label="Sign out" title="Sign out" onClick={logout}>
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button variant="primary" onClick={() => setAuthOpen(true)}>
                  <UserRound className="h-4 w-4" />
                  Login
                </Button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[280px_1fr_320px]">
          <div className="hidden lg:block">
            <FilterPanel
              filters={filters}
              facets={data?.facets ?? null}
              onChange={updateFilters}
              onReset={() => updateFilters(defaultFilters)}
            />
          </div>

          <section className="min-w-0 space-y-4">
            <div className="rounded-lg border border-border bg-panel p-4 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
                    Find colleges by outcomes, fit, and admission path.
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                    Search across a database-backed catalog, compare shortlists, and predict options from exam ranks.
                  </p>
                </div>
                <Link
                  href="/saved"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
                >
                  <Bookmark className="h-4 w-4" />
                  Saved items
                </Link>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-slate-50 p-3">
                  <p className="text-xs font-medium text-muted">Matching colleges</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">{metrics.total}</p>
                </div>
                <div className="rounded-lg border border-border bg-slate-50 p-3">
                  <p className="text-xs font-medium text-muted">Average listed fees</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    {metrics.avgFees ? formatCurrencyINR(metrics.avgFees) : "-"}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-slate-50 p-3">
                  <p className="text-xs font-medium text-muted">Best median package</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    {metrics.bestPlacement ? formatLpa(metrics.bestPlacement) : "-"}
                  </p>
                </div>
              </div>
            </div>

            {error ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <div className="space-y-3">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-32 animate-pulse rounded-lg border border-border bg-white shadow-sm"
                  />
                ))
              ) : data?.colleges.length ? (
                data.colleges.map((college) => (
                  <CollegeRow
                    key={college.id}
                    college={college}
                    selected={selected.some((item) => item.id === college.id)}
                    onToggleCompare={toggleCompare}
                    onAuthRequired={() => setAuthOpen(true)}
                    onSavedChange={syncSaved}
                  />
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-white px-6 py-14 text-center">
                  <h2 className="text-lg font-semibold text-foreground">No colleges match these filters.</h2>
                  <p className="mt-2 text-sm text-muted">Try clearing one filter or lowering the rating threshold.</p>
                </div>
              )}
            </div>

            {data ? (
              <div className="flex flex-col gap-3 rounded-lg border border-border bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">
                  Page {data.page} of {data.totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </section>

          <div className="hidden lg:block">
            <PredictorPanel facets={data?.facets ?? null} onCompare={toggleCompare} />
          </div>

          {mobileFiltersOpen ? (
            <div className="fixed inset-0 z-40 bg-slate-950/40 p-4 backdrop-blur-sm lg:hidden">
              <div className="ml-auto flex h-full max-w-sm flex-col gap-3 overflow-y-auto rounded-lg bg-background p-3">
                <Button variant="secondary" onClick={() => setMobileFiltersOpen(false)}>
                  Close filters
                </Button>
                <FilterPanel
                  filters={filters}
                  facets={data?.facets ?? null}
                  onChange={updateFilters}
                  onReset={() => updateFilters(defaultFilters)}
                />
                <PredictorPanel facets={data?.facets ?? null} onCompare={toggleCompare} />
              </div>
            </div>
          ) : null}
        </main>
      </div>

      <CompareTray
        selected={selected}
        onRemove={(id) => setSelected((current) => current.filter((college) => college.id !== id))}
        onClear={() => setSelected([])}
        onAuthRequired={() => setAuthOpen(true)}
      />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} />
    </>
  );
}
