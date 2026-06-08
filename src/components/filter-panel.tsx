"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SearchResponse } from "@/lib/types";

export type FilterState = {
  query: string;
  state: string;
  program: string;
  exam: string;
  minRating: string;
  maxFees: string;
  sort: "rating" | "fees" | "placements" | "name";
};

type FilterPanelProps = {
  filters: FilterState;
  facets: SearchResponse["facets"] | null;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
};

function update(filters: FilterState, patch: Partial<FilterState>) {
  return { ...filters, ...patch };
}

export function FilterPanel({ filters, facets, onChange, onReset }: FilterPanelProps) {
  const states = facets?.states ?? [];
  const programs = facets?.programs ?? [];
  const exams = facets?.exams ?? [];

  return (
    <aside className="rounded-lg border border-border bg-panel p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-accent">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Filters</h2>
            <p className="text-xs text-muted">Search, rank, fees, exams</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Reset filters" title="Reset filters" onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <label className="mt-4 block text-sm font-medium text-foreground">
        Search
        <div className="mt-1 flex h-10 items-center gap-2 rounded-md border border-border bg-white px-3">
          <Search className="h-4 w-4 text-muted" />
          <input
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            value={filters.query}
            placeholder="Name, city, state"
            onChange={(event) => onChange(update(filters, { query: event.target.value }))}
          />
        </div>
      </label>

      <div className="mt-4 space-y-3">
        <label className="block text-sm font-medium text-foreground">
          State
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.state}
            onChange={(event) => onChange(update(filters, { state: event.target.value }))}
          >
            <option value="all">All states</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Program
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.program}
            onChange={(event) => onChange(update(filters, { program: event.target.value }))}
          >
            <option value="all">All programs</option>
            {programs.map((program) => (
              <option key={program} value={program}>
                {program}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Exam
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.exam}
            onChange={(event) => onChange(update(filters, { exam: event.target.value }))}
          >
            <option value="all">All exams</option>
            {exams.map((exam) => (
              <option key={exam} value={exam}>
                {exam}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Minimum rating
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.minRating}
            onChange={(event) => onChange(update(filters, { minRating: event.target.value }))}
          >
            <option value="">Any rating</option>
            <option value="4">4.0+</option>
            <option value="4.3">4.3+</option>
            <option value="4.6">4.6+</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Max annual fees
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.maxFees}
            onChange={(event) => onChange(update(filters, { maxFees: event.target.value }))}
          >
            <option value="">Any fees</option>
            <option value="100000">Up to 1 lakh</option>
            <option value="250000">Up to 2.5 lakh</option>
            <option value="400000">Up to 4 lakh</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Sort by
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={filters.sort}
            onChange={(event) =>
              onChange(update(filters, { sort: event.target.value as FilterState["sort"] }))
            }
          >
            <option value="rating">Rating</option>
            <option value="placements">Median placement</option>
            <option value="fees">Lowest fees</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
    </aside>
  );
}
