"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Calculator, CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRank } from "@/lib/format";
import type { CollegeSummary, PredictorMatch, SearchResponse } from "@/lib/types";

type PredictorPanelProps = {
  facets: SearchResponse["facets"] | null;
  onCompare: (college: CollegeSummary) => void;
};

export function PredictorPanel({ facets, onCompare }: PredictorPanelProps) {
  const exams = facets?.exams ?? [];
  const programs = facets?.programs ?? [];
  const [exam, setExam] = useState("");
  const [program, setProgram] = useState("all");
  const [rank, setRank] = useState("");
  const [matches, setMatches] = useState<PredictorMatch[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/predictor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exam, program, rank: Number(rank) })
    });
    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Could not run predictor.");
      return;
    }

    setMatches(payload.matches);
  }

  return (
    <aside className="rounded-lg border border-border bg-panel p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-indigo-50 text-indigo-deep">
          <Calculator className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground">Predictor</h2>
          <p className="text-xs text-muted">Match exam rank to likely colleges</p>
        </div>
      </div>

      <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-foreground">
          Exam
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={exam}
            onChange={(event) => setExam(event.target.value)}
            required
          >
            <option value="">Choose exam</option>
            {exams.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Program
          <select
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={program}
            onChange={(event) => setProgram(event.target.value)}
          >
            <option value="all">Any program</option>
            {programs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-foreground">
          Rank
          <input
            className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
            value={rank}
            type="number"
            min={1}
            placeholder="Example: 1200"
            onChange={(event) => setRank(event.target.value)}
            required
          />
        </label>

        {error ? (
          <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <Button className="w-full" variant="primary" type="submit" disabled={loading}>
          {loading ? "Finding matches..." : "Get recommendations"}
        </Button>
      </form>

      <div className="mt-4 space-y-3">
        {matches.map((match) => (
          <div key={match.id} className="rounded-lg border border-border bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/colleges/${match.slug}`}
                  className="line-clamp-2 text-sm font-semibold text-foreground hover:text-accent"
                >
                  {match.name}
                </Link>
                <p className="mt-1 text-xs text-muted">
                  {match.matchedCutoff.program} via {match.matchedCutoff.exam}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded bg-white px-2 py-1 text-xs font-semibold text-accent">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {match.confidence}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
              <span>Score {match.fitScore}/100</span>
              <Button size="sm" variant="ghost" onClick={() => onCompare(match)}>
                <Plus className="h-4 w-4" />
                Compare
              </Button>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">
              Closing rank {formatRank(match.matchedCutoff.closingRank)}. {match.explanation}
            </p>
            <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px] font-semibold text-muted">
              {Object.entries(match.scoreBreakdown).map(([label, score]) => (
                <div key={label} className="rounded border border-border bg-white px-1 py-1">
                  <p className="capitalize">{label}</p>
                  <p className="text-foreground">{score}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1">
              {match.riskFactors.slice(0, 2).map((risk) => (
                <p key={risk} className="flex gap-1 text-xs leading-5 text-muted">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  {risk}
                </p>
              ))}
            </div>
          </div>
        ))}
        {!matches.length ? (
          <div className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">
            Results appear here after you enter an exam and rank.
          </div>
        ) : null}
      </div>
    </aside>
  );
}
