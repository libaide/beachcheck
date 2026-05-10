import Link from "next/link";
import type { ReactNode } from "react";
import {
  ChevronRight,
  Clock3,
  CloudRain,
  MapPin,
  MessageCircle,
  Navigation,
  Waves,
  Wind,
} from "lucide-react";
import type { BeachWithCondition } from "@/app/types/database";
import { formatMetric, formatUpdatedTime } from "@/app/lib/condition-format";
import { buildGoogleMapsDirectionsUrl } from "@/app/lib/maps";
import { ReasonPill } from "./ReasonPill";
import { StatusBadge } from "./StatusBadge";

type BeachCardProps = {
  beach: BeachWithCondition;
  index?: number;
};

export function BeachCard({ beach, index = 0 }: BeachCardProps) {
  const condition = beach.latest_condition;
  const status = condition?.status ?? "Regular";
  const updatedAt = formatUpdatedTime(condition);
  const reasons = condition?.reasons.length
    ? condition.reasons
    : ["Sin condición automática reciente"];
  const summary = getBeachSummary(status);
  const directionsUrl = buildGoogleMapsDirectionsUrl(beach.lat, beach.lng);

  return (
    <article
      className="animate-soft-enter overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/30 backdrop-blur transition duration-200 hover:border-white/20 hover:bg-slate-900 active:scale-[0.99]"
      style={{ animationDelay: `${index * 55}ms` }}
    >
      <div className="h-2 bg-gradient-to-r from-emerald-300 via-cyan-300 to-sky-400" />
      <div className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {beach.location ? (
              <p className="inline-flex items-center gap-1 text-sm font-medium text-cyan-200">
                <MapPin size={14} />
                {beach.location}
              </p>
            ) : null}
            <h2 className="mt-1 text-2xl font-bold text-white">{beach.name}</h2>
          </div>
          <StatusBadge status={status} />
        </div>

        <p className="text-sm leading-6 text-slate-300">{summary}</p>

        <div className="grid grid-cols-[1fr_1fr] gap-2">
          <Metric label="Score" value={`${Math.round(condition?.score ?? 0)}`} />
          <Metric
            icon={<Waves size={15} />}
            label="Olas"
            value={formatMetric(condition?.wave_height, "m")}
          />
          <Metric
            icon={<Wind size={15} />}
            label="Viento"
            value={formatMetric(condition?.wind_speed, "km/h")}
          />
          <Metric
            icon={<CloudRain size={15} />}
            label="Lluvia"
            value={formatMetric(condition?.precipitation, "mm")}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {reasons.map((reason) => (
            <ReasonPill key={reason} reason={reason} />
          ))}
        </div>

        {beach.latest_reports.length ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
              Reportes locales
            </p>
            <div className="mt-2 space-y-2">
              {beach.latest_reports.map((report) => (
                <p key={report.id} className="text-sm leading-5 text-slate-300">
                  {report.water_quality} · {report.wave_condition} ·{" "}
                  {report.crowd_level}
                  {report.comment ? ` — ${report.comment}` : ""}
                </p>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock3 size={13} />
                {updatedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle size={13} />
                {beach.latest_reports.length} locales
              </span>
            </div>
          </div>
          <div className="flex flex-1 flex-wrap justify-end gap-2 sm:flex-none">
            {directionsUrl ? (
              <a
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-bold text-white transition hover:bg-white/10 sm:flex-none"
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Cómo llegar a ${beach.name}`}
              >
                <Navigation size={16} />
                Cómo llegar
              </a>
            ) : null}
            <Link
              className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-full bg-white px-4 text-sm font-bold text-slate-950 transition hover:bg-emerald-100 sm:flex-none"
              href={`/beach/${beach.slug}`}
            >
              Ver más
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
      <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-lg font-black text-white">{value}</p>
    </div>
  );
}

function getBeachSummary(status: string) {
  if (status === "Excelente") {
    return "Condiciones meteorológicas favorables para visitar y entrar al agua.";
  }

  if (status === "Evitar") {
    return "El score automático recomienda evitar entrar al agua por ahora.";
  }

  return "Condiciones mixtas: revisa oleaje, viento y reportes locales antes de entrar.";
}
