import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { ReportForm } from "@/app/components/ReportForm";
import { getBeachConditions } from "@/app/lib/beaches";

export const revalidate = 60;

export default async function ReportPage() {
  const beaches = await getBeachConditions();

  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-10 pt-5">
        <header className="flex items-center justify-between">
          <Link
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-slate-100 transition hover:bg-white/10"
            href="/"
            aria-label="Volver"
          >
            <ArrowLeft size={21} />
          </Link>
          <div className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-sm font-bold text-emerald-100">
            Nuevo reporte
          </div>
        </header>

        <div className="mt-7">
          <p className="flex items-center gap-1 text-sm font-semibold text-cyan-200">
            <MapPin size={15} />
            BeachCheck La Ceiba
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">
            Reporta la condición de la playa
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-300">
            Comparte lo que ves ahora para ayudar a otras personas a decidir
            dónde entrar al agua. Tu reporte complementa el score automático,
            no lo reemplaza.
          </p>
        </div>

        <div className="mt-7 rounded-[32px] border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/30 backdrop-blur">
          <ReportForm beaches={beaches} />
        </div>
      </section>
    </main>
  );
}
