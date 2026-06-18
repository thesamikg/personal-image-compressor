"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-red-50 text-red-700">
          <TriangleAlert aria-hidden className="size-6" />
        </div>
        <h1 className="mt-5 text-xl font-semibold text-zinc-950">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          The compressor could not recover automatically. Reload the page or try
          again.
        </p>
        <button
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
          onClick={reset}
          type="button"
        >
          <RotateCcw aria-hidden className="size-4" />
          Try again
        </button>
      </div>
    </main>
  );
}
