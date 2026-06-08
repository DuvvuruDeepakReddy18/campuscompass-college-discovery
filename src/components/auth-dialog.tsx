"use client";

import { FormEvent, useState } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserSafe } from "@/lib/types";

type AuthDialogProps = {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: UserSafe) => void;
};

export function AuthDialog({ open, onClose, onAuthenticated }: AuthDialogProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Authentication failed.");
      return;
    }

    onAuthenticated(payload.user);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-border bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {mode === "signup" ? "Create your account" : "Sign in to continue"}
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Save colleges, compare shortlists, and keep your decisions in one place.
            </p>
          </div>
          <Button size="icon" variant="ghost" aria-label="Close authentication dialog" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            className={`flex h-9 items-center justify-center gap-2 rounded text-sm font-semibold transition ${
              mode === "login" ? "bg-white text-foreground shadow-sm" : "text-muted"
            }`}
            onClick={() => setMode("login")}
          >
            <LogIn className="h-4 w-4" />
            Login
          </button>
          <button
            type="button"
            className={`flex h-9 items-center justify-center gap-2 rounded text-sm font-semibold transition ${
              mode === "signup" ? "bg-white text-foreground shadow-sm" : "text-muted"
            }`}
            onClick={() => setMode("signup")}
          >
            <UserPlus className="h-4 w-4" />
            Signup
          </button>
        </div>

        <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
          {mode === "signup" ? (
            <label className="block text-sm font-medium text-foreground">
              Name
              <input
                className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm text-foreground"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                required
              />
            </label>
          ) : null}
          <label className="block text-sm font-medium text-foreground">
            Email
            <input
              className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm text-foreground"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            Password
            <input
              className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm text-foreground"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>

          {error ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <Button className="w-full" variant="primary" type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
