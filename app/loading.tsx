import { Waves } from "lucide-react";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-5">
        <header className="flex items-center justify-between">
          <div>
            <div className="h-4 w-16 animate-pulse rounded-full bg-emerald-200/20" />
            <div className="mt-2 h-8 w-40 animate-pulse rounded-full bg-white/10" />
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
            <Waves className="text-cyan-200" size={24} />
          </div>
        </header>

        <div className="mt-6 rounded-[32px] border border-emerald-300/20 bg-white/[0.06] p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="h-4 w-36 animate-pulse rounded-full bg-emerald-200/20" />
              <div className="h-8 w-44 animate-pulse rounded-full bg-white/10" />
            </div>
            <div className="h-8 w-24 animate-pulse rounded-full bg-white/10" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-2xl border border-white/10 bg-black/20"
              />
            ))}
          </div>
          <div className="mt-5 h-11 w-full animate-pulse rounded-full bg-white/10" />
        </div>

        <div className="mt-7 flex items-center justify-between">
          <div>
            <div className="h-4 w-24 animate-pulse rounded-full bg-white/10" />
            <div className="mt-2 h-6 w-44 animate-pulse rounded-full bg-white/10" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-full bg-white/10" />
        </div>

        <div className="mt-4 space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/80"
            >
              <div className="h-2 bg-gradient-to-r from-emerald-300/40 via-cyan-300/40 to-sky-400/40" />
              <div className="space-y-5 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="h-4 w-28 animate-pulse rounded-full bg-cyan-200/20" />
                    <div className="h-7 w-44 animate-pulse rounded-full bg-white/10" />
                  </div>
                  <div className="h-8 w-24 animate-pulse rounded-full bg-white/10" />
                </div>
                <div className="h-12 animate-pulse rounded-2xl bg-white/10" />
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 4 }).map((__, metricIndex) => (
                    <div
                      key={metricIndex}
                      className="h-16 animate-pulse rounded-2xl bg-black/20"
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <div className="h-9 w-24 animate-pulse rounded-full bg-white/10" />
                  <div className="h-9 w-28 animate-pulse rounded-full bg-white/10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
