"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, DatabaseZap, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sampleCollegeCsv } from "@/lib/import";

export function AdminImportPanel() {
  const [csv, setCsv] = useState(sampleCollegeCsv);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setStatus("");

    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "x-admin-token": token } : {})
      },
      body: JSON.stringify({ csv, token })
    });
    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Import failed.");
      return;
    }

    setStatus(`Imported ${payload.imported} college rows.`);
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-5 sm:px-6">
      <Link
        href="/"
        className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <section className="mt-4 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-50 text-accent">
            <DatabaseZap className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">College CSV import</h1>
            <p className="text-sm leading-6 text-muted">
              Update the catalog from structured CSV without editing seed files.
            </p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={submitImport}>
          <label className="block text-sm font-medium text-foreground">
            Admin token
            <input
              className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Required in production when ADMIN_IMPORT_TOKEN is set"
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            CSV content
            <textarea
              className="mt-1 min-h-80 w-full resize-y rounded-md border border-border bg-white px-3 py-2 font-mono text-xs leading-5 text-foreground"
              value={csv}
              onChange={(event) => setCsv(event.target.value)}
            />
          </label>

          {error ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
          {status ? (
            <div className="rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-accent">
              {status}
            </div>
          ) : null}

          <Button variant="primary" type="submit" disabled={loading}>
            <Upload className="h-4 w-4" />
            {loading ? "Importing..." : "Import colleges"}
          </Button>
        </form>
      </section>
    </main>
  );
}
