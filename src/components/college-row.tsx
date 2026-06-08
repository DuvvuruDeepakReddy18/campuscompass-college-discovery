"use client";

import Link from "next/link";
import { BarChart3, MapPin, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveButton } from "@/components/save-button";
import { formatCurrencyINR, formatLpa } from "@/lib/format";
import type { CollegeSummary } from "@/lib/types";

type CollegeRowProps = {
  college: CollegeSummary;
  selected: boolean;
  onToggleCompare: (college: CollegeSummary) => void;
  onAuthRequired: () => void;
  onSavedChange: (collegeId: string, saved: boolean) => void;
};

export function CollegeRow({
  college,
  selected,
  onToggleCompare,
  onAuthRequired,
  onSavedChange
}: CollegeRowProps) {
  return (
    <article className="grid gap-4 rounded-lg border border-border bg-white p-4 shadow-sm transition hover:border-teal-200 hover:shadow-md lg:grid-cols-[1.2fr_0.8fr_0.8fr_auto] lg:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/colleges/${college.slug}`}
            className="min-w-0 text-base font-semibold text-foreground hover:text-accent"
          >
            {college.name}
          </Link>
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-muted">{college.type}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {college.city}, {college.state}
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {college.rating.toFixed(1)}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {college.programs.slice(0, 3).map((program) => (
            <span key={program} className="rounded bg-teal-50 px-2 py-1 text-xs font-semibold text-accent">
              {program}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm lg:block lg:space-y-1">
        <div>
          <p className="text-xs text-muted">Annual fees</p>
          <p className="font-semibold text-foreground">{formatCurrencyINR(college.annualFees)}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Exams</p>
          <p className="font-semibold text-foreground">{college.exams.join(", ")}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm lg:block lg:space-y-1">
        <div>
          <p className="text-xs text-muted">Median package</p>
          <p className="font-semibold text-foreground">{formatLpa(college.medianPackage)}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Placement rate</p>
          <p className="font-semibold text-foreground">{college.placementRate.toFixed(0)}%</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
        <SaveButton
          collegeId={college.id}
          initialSaved={college.saved}
          onAuthRequired={onAuthRequired}
          onSavedChange={(saved) => onSavedChange(college.id, saved)}
        />
        <Button
          variant={selected ? "primary" : "secondary"}
          size="sm"
          onClick={() => onToggleCompare(college)}
        >
          {selected ? <BarChart3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {selected ? "Selected" : "Compare"}
        </Button>
      </div>
    </article>
  );
}
