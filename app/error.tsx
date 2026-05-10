"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[24px] border border-amber-300/20 bg-amber-300/10 text-amber-100">
          <TriangleAlert size={30} />
        </div>
        <h1 className="mt-6 text-3xl font-black tracking-tight">
          Weather is taking a moment
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-300">
          We could not refresh beach conditions just now. Your last loaded app
          screen may still work, and local reports can be submitted when
          connected.
        </p>
        <button
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 px-5 text-sm font-black text-slate-950"
          type="button"
          onClick={reset}
        >
          <RefreshCw size={17} />
          Try again
        </button>
      </section>
    </main>
  );
}
