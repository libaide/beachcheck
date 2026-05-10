"use client";

import { type FormEvent, useState, useTransition } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { createReport } from "@/app/lib/beaches";
import type { BeachWithCondition } from "@/app/types/database";
import { ConditionChip } from "./ConditionChip";

const waterOptions = ["Clara", "Algo turbia", "Turbia", "Con residuos"];
const waveOptions = ["Calma", "Oleaje suave", "Corriente media", "Fuerte"];
const crowdOptions = ["Poca gente", "Moderado", "Lleno"];

type ReportFormProps = {
  beaches: BeachWithCondition[];
};

export function ReportForm({ beaches }: ReportFormProps) {
  const [beachId, setBeachId] = useState(beaches[0]?.id ?? "");
  const [water, setWater] = useState(waterOptions[0]);
  const [waves, setWaves] = useState(waveOptions[1]);
  const [crowd, setCrowd] = useState(crowdOptions[0]);
  const [comment, setComment] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    startTransition(async () => {
      const result = await createReport({
        beach_id: beachId,
        water_quality: water,
        wave_condition: waves,
        crowd_level: crowd,
        comment,
      });

      setResult(result);

      if (result.ok) {
        setComment("");
      }
    });
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
          Playa
        </legend>
        <div className="flex flex-wrap gap-2">
          {beaches.map((beach) => (
            <ConditionChip
              key={beach.id}
              asButton
              selected={beachId === beach.id}
              tone="emerald"
              onClick={() => setBeachId(beach.id)}
            >
              {beach.name}
            </ConditionChip>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
          Calidad del agua
        </legend>
        <div className="flex flex-wrap gap-2">
          {waterOptions.map((option) => (
            <ConditionChip
              key={option}
              asButton
              selected={water === option}
              tone={option.includes("residuos") ? "rose" : "emerald"}
              onClick={() => setWater(option)}
            >
              {option}
            </ConditionChip>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
          Olas y corrientes
        </legend>
        <div className="flex flex-wrap gap-2">
          {waveOptions.map((option) => (
            <ConditionChip
              key={option}
              asButton
              selected={waves === option}
              tone={option === "Fuerte" ? "amber" : "default"}
              onClick={() => setWaves(option)}
            >
              {option}
            </ConditionChip>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
          Nivel de gente
        </legend>
        <div className="flex flex-wrap gap-2">
          {crowdOptions.map((option) => (
            <ConditionChip
              key={option}
              asButton
              selected={crowd === option}
              onClick={() => setCrowd(option)}
            >
              {option}
            </ConditionChip>
          ))}
        </div>
      </fieldset>

      <label className="block space-y-2">
        <span className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
          Comentario opcional
        </span>
        <textarea
          className="min-h-28 w-full resize-none rounded-[24px] border border-white/10 bg-white/[0.06] p-4 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-300/70 focus:ring-4 focus:ring-emerald-300/10"
          placeholder="Ej. Agua clara, poca corriente cerca de la orilla..."
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>

      {result ? (
        <div
          className={
            result.ok
              ? "flex items-center gap-2 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-4 text-sm font-medium text-emerald-100"
              : "flex items-center gap-2 rounded-2xl border border-rose-300/30 bg-rose-400/10 p-4 text-sm font-medium text-rose-100"
          }
        >
          <CheckCircle2 size={18} />
          {result.message}
        </div>
      ) : null}

      <button
        className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 text-base font-black text-slate-950 shadow-xl shadow-cyan-950/40 transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isPending || !beachId}
        type="submit"
      >
        {isPending ? "Enviando..." : "Enviar reporte"}
        <Send size={18} />
      </button>
    </form>
  );
}
