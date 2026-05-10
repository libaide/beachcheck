import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Clock3,
  CloudRain,
  MapPin,
  Navigation,
  Trophy,
  Waves,
  Wind,
} from "lucide-react";
import type { BeachWithCondition } from "@/app/types/database";
import { formatMetric, formatUpdatedTime } from "@/app/lib/condition-format";
import { buildGoogleMapsDirectionsUrl } from "@/app/lib/maps";
import { StatusBadge } from "./StatusBadge";

type BestBeachCardProps = {
  beach: BeachWithCondition;
};

export function BestBeachCard({ beach }: BestBeachCardProps) {
  const condition = beach.latest_condition;
  const directionsUrl = buildGoogleMapsDirectionsUrl(beach.lat, beach.lng);

  return (
    <article className="animate-soft-enter mt-6 overflow-hidden rounded-[32px] border border-emerald-300/20 bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.28),transparent_36%),linear-gradient(135deg,rgba(15,23,42,0.96),rgba(6,78,59,0.62))] p-5 shadow-2xl shadow-emerald-950/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-300 text-slate-950">
            <Trophy size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-100">
              Best beach right now
            </p>
            <h2 className="mt-1 text-2xl font-black">{beach.name}</h2>
            {beach.location ? (
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-cyan-100">
                <MapPin size={14} />
                {beach.location}
              </p>
            ) : null}
          </div>
        </div>
        <StatusBadge status={condition?.status ?? "Regular"} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <HeroMetric label="Score" value={`${Math.round(condition?.score ?? 0)}`} />
        <HeroMetric
          icon={<Waves size={15} />}
          label="Waves"
          value={formatMetric(condition?.wave_height, "m")}
        />
        <HeroMetric
          icon={<Wind size={15} />}
          label="Wind"
          value={formatMetric(condition?.wind_speed, "km/h")}
        />
        <HeroMetric
          icon={<CloudRain size={15} />}
          label="Rain"
          value={formatMetric(condition?.precipitation, "mm")}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-300">
          <Clock3 size={14} />
          {formatUpdatedTime(condition)}
        </p>
        <div className="flex flex-1 flex-wrap justify-end gap-2 sm:flex-none">
          {directionsUrl ? (
            <a
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-black text-white transition hover:bg-white/10 sm:flex-none"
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
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-black text-slate-950 transition hover:bg-emerald-100 sm:flex-none"
            href={`/beach/${beach.slug}`}
          >
            View details
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function HeroMetric({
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
      <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-300">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-lg font-black text-white">{value}</p>
    </div>
  );
}
