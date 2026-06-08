"use client";

import Link from "next/link";
import { BarChart3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveComparisonButton } from "@/components/save-comparison-button";
import type { CollegeSummary } from "@/lib/types";

type CompareTrayProps = {
  selected: CollegeSummary[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onAuthRequired: () => void;
};

export function CompareTray({ selected, onRemove, onClear, onAuthRequired }: CompareTrayProps) {
  if (!selected.length) return null;

  const ids = selected.map((college) => college.id);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 shadow-2xl backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BarChart3 className="h-4 w-4 text-accent" />
            Compare shortlist
          </span>
          {selected.map((college) => (
            <span
              key={college.id}
              className="inline-flex max-w-full items-center gap-2 rounded-md border border-border bg-slate-50 px-2 py-1 text-sm font-medium text-foreground"
            >
              <span className="max-w-48 truncate">{college.name}</span>
              <button
                type="button"
                aria-label={`Remove ${college.name}`}
                className="text-muted hover:text-foreground"
                onClick={() => onRemove(college.id)}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={onClear}>
            Clear
          </Button>
          <SaveComparisonButton collegeIds={ids} onAuthRequired={onAuthRequired} />
          <Link
            href={`/compare?ids=${ids.join(",")}`}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition ${
              selected.length >= 2
                ? "bg-accent text-white hover:bg-teal-800"
                : "pointer-events-none bg-slate-200 text-muted"
            }`}
          >
            Open compare
          </Link>
        </div>
      </div>
    </div>
  );
}
