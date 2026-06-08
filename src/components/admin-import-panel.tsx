"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, DatabaseZap, LogIn, ShieldCheck, Upload } from "lucide-react";
import { AuthDialog } from "@/components/auth-dialog";
import { Button } from "@/components/ui/button";
import { sampleCollegeCsv } from "@/lib/import";
import type { UserSafe } from "@/lib/types";

export function AdminImportPanel() {
  const [csv, setCsv] = useState(sampleCollegeCsv);
  const [token, setToken] = useState("");
  const [user, setUser] = useState<UserSafe | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const payload = await response.json();
      if (!cancelled && response.ok) setUser(payload.user ?? null);
    }

    void loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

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
    <>
      <main className="mx-auto min-h-screen max-w-5xl px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <section className="mt-4 rounded-lg border border-border bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
            {isAdmin ? (
              <span className="inline-flex w-fit items-center gap-2 rounded-md bg-teal-50 px-3 py-2 text-sm font-semibold text-accent">
                <ShieldCheck className="h-4 w-4" />
                Admin signed in
              </span>
            ) : (
              <Button variant="secondary" onClick={() => setAuthOpen(true)}>
                <LogIn className="h-4 w-4" />
                Admin sign in
              </Button>
            )}
          </div>

          <form className="mt-5 space-y-4" onSubmit={submitImport}>
            <details className="rounded-md border border-border bg-slate-50 px-3 py-2 text-sm text-muted">
              <summary className="cursor-pointer font-semibold text-foreground">Token fallback</summary>
              <label className="mt-3 block text-sm font-medium text-foreground">
                Admin token
                <input
                  className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  placeholder="Optional fallback if admin login is unavailable"
                />
              </label>
            </details>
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

            <Button variant="primary" type="submit" disabled={loading || (!isAdmin && !token)}>
              <Upload className="h-4 w-4" />
              {loading ? "Importing..." : "Import colleges"}
            </Button>
          </form>
        </section>
      </main>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} />
    </>
  );
}
