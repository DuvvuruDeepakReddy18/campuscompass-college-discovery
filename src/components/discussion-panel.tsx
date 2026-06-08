"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { MessageCircle, Send, Wifi } from "lucide-react";
import { AuthDialog } from "@/components/auth-dialog";
import { Button } from "@/components/ui/button";
import type { DiscussionQuestion, UserSafe } from "@/lib/types";

type DiscussionPanelProps = {
  collegeSlug: string;
};

export function DiscussionPanel({ collegeSlug }: DiscussionPanelProps) {
  const [questions, setQuestions] = useState<DiscussionQuestion[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [, setUser] = useState<UserSafe | null>(null);

  const loadQuestions = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const response = await fetch(`/api/colleges/${collegeSlug}/questions`, { cache: "no-store" });
    const payload = await response.json();
    if (response.ok) {
      setQuestions(payload.questions ?? []);
      setError("");
    } else {
      setError(payload.error ?? "Could not load discussions.");
    }
    setLoading(false);
  }, [collegeSlug]);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      const response = await fetch(`/api/colleges/${collegeSlug}/questions`, { cache: "no-store" });
      const payload = await response.json();
      if (cancelled) return;
      if (response.ok) setQuestions(payload.questions ?? []);
      else setError(payload.error ?? "Could not load discussions.");
      setLoading(false);
    }

    void loadInitial();
    const timer = window.setInterval(() => {
      void loadQuestions();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [collegeSlug, loadQuestions]);

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch(`/api/colleges/${collegeSlug}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body })
    });
    const payload = await response.json();

    if (response.status === 401) {
      setAuthOpen(true);
      return;
    }

    if (!response.ok) {
      setError(payload.error ?? "Could not ask question.");
      return;
    }

    setQuestions((current) => [payload.question, ...current]);
    setTitle("");
    setBody("");
  }

  async function answerQuestion(questionId: string) {
    setError("");
    const response = await fetch(`/api/questions/${questionId}/answers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: answerDrafts[questionId] ?? "" })
    });
    const payload = await response.json();

    if (response.status === 401) {
      setAuthOpen(true);
      return;
    }

    if (!response.ok) {
      setError(payload.error ?? "Could not add answer.");
      return;
    }

    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? { ...question, answers: [...question.answers, payload.answer] }
          : question
      )
    );
    setAnswerDrafts((current) => ({ ...current, [questionId]: "" }));
  }

  return (
    <>
      <section className="mt-5 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-accent" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">Live Q&A</h2>
              <p className="text-sm text-muted">Questions refresh every few seconds while this page is open.</p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1 rounded bg-teal-50 px-2 py-1 text-xs font-semibold text-accent">
            <Wifi className="h-3.5 w-3.5" />
            Realtime polling
          </span>
        </div>

        <form className="mt-4 grid gap-3" onSubmit={askQuestion}>
          <input
            className="h-10 rounded-md border border-border bg-white px-3 text-sm text-foreground"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ask about placements, hostels, branches, or admissions"
            required
          />
          <textarea
            className="min-h-24 resize-y rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Add context so other students can answer precisely"
            required
          />
          <Button className="w-fit" variant="primary" type="submit">
            <Send className="h-4 w-4" />
            Ask question
          </Button>
        </form>

        {error ? (
          <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="mt-5 space-y-4">
          {loading ? (
            <div className="h-24 animate-pulse rounded-lg border border-border bg-slate-50" />
          ) : questions.length ? (
            questions.map((question) => (
              <article key={question.id} className="rounded-lg border border-border bg-slate-50 p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{question.title}</h3>
                    <p className="mt-1 text-xs text-muted">
                      {question.authorName} · {new Date(question.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-muted">{question.answers.length} answers</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{question.body}</p>

                <div className="mt-4 space-y-2">
                  {question.answers.map((answer) => (
                    <div key={answer.id} className="rounded-md border border-border bg-white px-3 py-2">
                      <p className="text-sm leading-6 text-foreground">{answer.body}</p>
                      <p className="mt-1 text-xs text-muted">
                        {answer.authorName} · {new Date(answer.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="h-10 flex-1 rounded-md border border-border bg-white px-3 text-sm text-foreground"
                    value={answerDrafts[question.id] ?? ""}
                    onChange={(event) =>
                      setAnswerDrafts((current) => ({ ...current, [question.id]: event.target.value }))
                    }
                    placeholder="Write a concise answer"
                  />
                  <Button variant="secondary" onClick={() => answerQuestion(question.id)}>
                    Answer
                  </Button>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center text-sm text-muted">
              No questions yet. Ask the first one for this college.
            </div>
          )}
        </div>
      </section>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} />
    </>
  );
}
