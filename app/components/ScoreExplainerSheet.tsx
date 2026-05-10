"use client";

import { useState } from "react";
import { HelpCircle, X } from "lucide-react";

export function ScoreExplainerSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 text-sm font-bold text-cyan-100 transition hover:bg-white/10 active:scale-[0.98]"
        type="button"
        onClick={() => setOpen(true)}
      >
        <HelpCircle size={16} />
        How scores work
      </button>

      {open ? (
        <div className="fixed inset-0 z-40 flex items-end bg-black/60 px-3 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
          <button
            className="absolute inset-0 cursor-default"
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
          />
          <section className="relative mx-auto mb-3 w-full max-w-md animate-sheet-up rounded-t-[32px] border border-white/10 bg-[#0b1717] p-5 shadow-2xl shadow-black/50">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-emerald-200">
                  BeachCheck score
                </p>
                <h2 className="mt-1 text-2xl font-black text-white">
                  A quick read on beach conditions
                </h2>
              </div>
              <button
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-slate-100"
                type="button"
                aria-label="Close score explainer"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
              <p>
                We start each beach at 100, then gently lower the score when
                waves, wind, rain, or UV make conditions less comfortable.
              </p>
              <p>
                Calm waves, light wind, and no rain help keep a beach in great
                shape. Strong wind, choppy water, heavy rain, or high UV can
                push the score down.
              </p>
            </div>

            <div className="mt-5 grid gap-2">
              <Example label="Excelente" text="Good beach weather and easy conditions." />
              <Example label="Regular" text="Mixed conditions. Check details before swimming." />
              <Example label="Evitar" text="Rough or uncomfortable conditions right now." />
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

function Example({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
      <p className="text-sm font-black text-white">{label}</p>
      <p className="mt-1 text-sm text-slate-300">{text}</p>
    </div>
  );
}
