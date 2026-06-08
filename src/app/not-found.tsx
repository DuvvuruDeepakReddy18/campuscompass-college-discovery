import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-semibold text-accent">Not found</p>
      <h1 className="text-3xl font-semibold text-foreground">This college page is unavailable.</h1>
      <p className="max-w-xl text-sm leading-6 text-muted">
        The college may have been removed from the dataset or the URL is incorrect.
      </p>
      <Link
        href="/"
        className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
      >
        Back to discovery
      </Link>
    </main>
  );
}
