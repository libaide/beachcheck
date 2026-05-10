import Link from "next/link";
import { CloudSun, Plus } from "lucide-react";

export function EmptyConditionsState() {
  return (
    <div className="mt-6 rounded-[28px] border border-cyan-200/20 bg-cyan-200/[0.05] p-5 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-200/15 text-cyan-100">
        <CloudSun size={24} />
      </div>
      <h2 className="mt-4 text-xl font-black text-white">
        Aún no hay clima calculado
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        El motor meteorológico todavía no ha publicado condiciones. Puedes
        dejar un reporte local mientras se actualiza.
      </p>
      <Link
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 px-4 text-sm font-black text-slate-950"
        href="/report"
      >
        <Plus size={16} />
        Enviar reporte
      </Link>
    </div>
  );
}
