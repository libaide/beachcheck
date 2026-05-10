import Link from "next/link";
import { Activity, MapPin, Plus, Waves } from "lucide-react";
import { AppFooter } from "@/app/components/AppFooter";
import { BeachCard } from "@/app/components/BeachCard";
import { BestBeachCard } from "@/app/components/BestBeachCard";
import { EmptyConditionsState } from "@/app/components/EmptyConditionsState";
import { ScoreExplainerSheet } from "@/app/components/ScoreExplainerSheet";
import { getBeachConditions } from "@/app/lib/beaches";

export const revalidate = 60;

export default async function Home() {
  const beaches = await getBeachConditions();
  const beachesWithConditions = beaches.filter((beach) => beach.latest_condition);
  const bestBeach = beachesWithConditions.reduce<typeof beaches[number] | null>(
    (best, beach) => {
      if (!best) {
        return beach;
      }

      return (beach.latest_condition?.score ?? 0) >
        (best.latest_condition?.score ?? 0)
        ? beach
        : best;
    },
    null
  );
  const hasConditionData = beachesWithConditions.length > 0;
  const averageScore = beachesWithConditions.length
    ? Math.round(
        beachesWithConditions.reduce(
          (total, beach) => total + (beach.latest_condition?.score ?? 0),
          0
        ) / beachesWithConditions.length
      )
    : 0;
  const localReports = beaches.reduce(
    (total, beach) => total + beach.latest_reports.length,
    0
  );
  const stats = [
    { label: "Playas", value: String(beaches.length) },
    { label: "Reportes locales", value: String(localReports) },
    { label: "Score medio", value: String(averageScore) },
  ];

  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))]">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-200">La Ceiba</p>
            <h1 className="text-3xl font-black tracking-tight">BeachCheck</h1>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
            <Waves className="text-cyan-200" size={24} />
          </div>
        </header>

        {bestBeach ? <BestBeachCard beach={bestBeach} /> : <EmptyConditionsState />}

        <div className="mt-4 flex justify-end">
          <ScoreExplainerSheet />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-3"
            >
              <p className="text-xl font-black">{stat.value}</p>
              <p className="mt-1 text-[11px] font-medium text-slate-300">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div id="beaches" className="mt-7 flex scroll-mt-4 items-center justify-between">
          <div>
            <p className="flex items-center gap-1 text-sm font-medium text-slate-400">
              <MapPin size={15} />
              Costa norte
            </p>
            <h2 className="mt-1 text-xl font-black">Playas monitoreadas</h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-bold text-cyan-100">
            <Activity size={16} />
            Weather-first
          </div>
        </div>

        {!hasConditionData ? (
          <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-300">
            Las playas ya están listas para recibir reportes locales. Las
            condiciones automáticas aparecerán después de ejecutar el motor de
            clima.
          </p>
        ) : null}

        {beaches.length ? (
          <div className="mt-4 space-y-4">
            {beaches.map((beach, index) => (
              <BeachCard key={beach.name} beach={beach} index={index} />
            ))}
          </div>
        ) : (
          <EmptyConditionsState />
        )}
        <AppFooter />
      </section>

      <Link
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-10 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-cyan-300 text-slate-950 shadow-2xl shadow-cyan-950/50 ring-8 ring-slate-950/70 transition duration-200 hover:scale-105 active:scale-95"
        href="/report"
        aria-label="Reportar condición"
      >
        <Plus size={30} strokeWidth={3} />
      </Link>
    </main>
  );
}
