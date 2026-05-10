import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  CloudRain,
  Droplets,
  Eye,
  MapPin,
  Navigation,
  Plus,
  Sun,
  Thermometer,
  Waves,
  Wind,
} from "lucide-react";
import { AppFooter } from "@/app/components/AppFooter";
import { EmptyConditionsState } from "@/app/components/EmptyConditionsState";
import { ReasonPill } from "@/app/components/ReasonPill";
import { ScoreExplainerSheet } from "@/app/components/ScoreExplainerSheet";
import { ShareBeachButton } from "@/app/components/ShareBeachButton";
import { StatusBadge } from "@/app/components/StatusBadge";
import { formatMetric, formatRelativeTime, formatUpdatedTime } from "@/app/lib/condition-format";
import { getBeachBySlug, getLatestReports } from "@/app/lib/beaches";
import { buildGoogleMapsDirectionsUrl } from "@/app/lib/maps";
import type { Report } from "@/app/types/database";

type BeachPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 60;

export async function generateMetadata({
  params,
}: BeachPageProps): Promise<Metadata> {
  const { slug } = await params;
  const beach = await getBeachBySlug(slug);

  if (!beach) {
    return {
      title: "Playa no encontrada | BeachCheck",
      description: "Consulta condiciones de playas en La Ceiba con BeachCheck.",
    };
  }

  const status = beach.latest_condition?.status ?? "sin condición reciente";

  return {
    title: `${beach.name} | BeachCheck La Ceiba`,
    description: `Estado de ${beach.name}: ${status}. Revisa oleaje, viento, lluvia, UV y reportes locales.`,
  };
}

export default async function BeachDetailPage({ params }: BeachPageProps) {
  const { slug } = await params;
  const beach = await getBeachBySlug(slug);

  if (!beach) {
    notFound();
  }

  const reports = await getLatestReports(beach.id);
  const condition = beach.latest_condition;
  const status = condition?.status ?? "Regular";
  const reasons = condition?.reasons.length
    ? condition.reasons
    : ["Sin condición automática reciente"];
  const directionsUrl = buildGoogleMapsDirectionsUrl(beach.lat, beach.lng);

  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))]">
        <header className="flex items-center justify-between">
          <Link
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-slate-100 transition hover:bg-white/10"
            href="/"
            aria-label="Volver al inicio"
          >
            <ArrowLeft size={21} />
          </Link>
          <div className="flex items-center gap-2">
            <ShareBeachButton beachName={beach.name} status={status} />
            <StatusBadge status={status} />
          </div>
        </header>

        <section className="animate-soft-enter mt-6 overflow-hidden rounded-[34px] border border-emerald-300/20 bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.28),transparent_38%),linear-gradient(145deg,rgba(15,23,42,0.97),rgba(6,78,59,0.58))] p-5 shadow-2xl shadow-emerald-950/30">
          {beach.location ? (
            <p className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-200">
              <MapPin size={15} />
              {beach.location}
            </p>
          ) : null}
          <h1 className="mt-2 text-4xl font-black tracking-tight">
            {beach.name}
          </h1>

          {directionsUrl ? (
            <a
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-black text-slate-950 transition hover:bg-emerald-100 sm:w-auto sm:px-5"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Cómo llegar a ${beach.name}`}
            >
              <Navigation size={17} />
              Cómo llegar
            </a>
          ) : null}

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-300">
                Score
              </p>
              <p className="text-7xl font-black leading-none tracking-tight">
                {condition ? Math.round(condition.score) : "--"}
              </p>
            </div>
            <p className="mb-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/20 px-3 py-2 text-xs font-medium text-slate-200">
              <Clock3 size={14} />
              {formatUpdatedTime(condition)}
            </p>
          </div>
        </section>

        {condition ? (
          <>
            <section className="mt-5 grid grid-cols-2 gap-2">
              <DetailMetric
                icon={<Waves size={17} />}
                label="Wave height"
                value={formatMetric(condition.wave_height, "m")}
              />
              <DetailMetric
                icon={<Droplets size={17} />}
                label="Wave period"
                value={formatMetric(condition.wave_period, "s")}
              />
              <DetailMetric
                icon={<Wind size={17} />}
                label="Wind speed"
                value={formatMetric(condition.wind_speed, "km/h")}
              />
              <DetailMetric
                icon={<CloudRain size={17} />}
                label="Precipitation"
                value={formatMetric(condition.precipitation, "mm")}
              />
              <DetailMetric
                icon={<Thermometer size={17} />}
                label="Water temp"
                value={formatMetric(condition.water_temp, "°C")}
              />
              <DetailMetric
                icon={<Sun size={17} />}
                label="UV index"
                value={formatPlainNumber(condition.uv_index)}
              />
              <DetailMetric
                icon={<Eye size={17} />}
                label="Visibility"
                value={formatMetric(condition.visibility, "km")}
                wide
              />
            </section>

            <section className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-black">Why this score?</h2>
                <ScoreExplainerSheet />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {reasons.map((reason) => (
                  <ReasonPill key={reason} reason={reason} />
                ))}
              </div>
            </section>
          </>
        ) : (
          <EmptyConditionPanel />
        )}

        <section className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Community context
              </p>
              <h2 className="mt-1 text-xl font-black">Local reports</h2>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-bold text-cyan-100">
              {reports.length} recent
            </span>
          </div>

          {reports.length ? (
            <div className="mt-4 space-y-3">
              {reports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-[26px] border border-white/10 bg-white/[0.05] p-5">
              <h3 className="text-lg font-black text-white">
                No local reports yet
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Be the first to add beach-level context for today.
              </p>
            </div>
          )}
        </section>
        <AppFooter />
      </section>

      <Link
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-10 flex h-14 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 text-base font-black text-slate-950 shadow-2xl shadow-cyan-950/50 ring-8 ring-slate-950/70 transition duration-200 hover:scale-[1.02] active:scale-[0.99]"
        href="/report"
      >
        <Plus size={19} />
        Submit local report
      </Link>
    </main>
  );
}

function DetailMetric({
  icon,
  label,
  value,
  wide = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={
        wide
          ? "animate-soft-enter col-span-2 rounded-[24px] border border-white/10 bg-slate-900/80 p-4 transition duration-200 hover:border-white/20"
          : "animate-soft-enter rounded-[24px] border border-white/10 bg-slate-900/80 p-4 transition duration-200 hover:border-white/20"
      }
    >
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {icon}
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function ReportCard({ report }: { report: Report }) {
  return (
    <article className="animate-soft-enter rounded-[24px] border border-white/10 bg-slate-900/80 p-4 transition duration-200 hover:border-white/20">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-3 py-1 text-xs font-bold text-cyan-100">
          {report.crowd_level}
        </span>
        <span className="rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1 text-xs font-bold text-emerald-100">
          {report.water_quality}
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-bold text-slate-200">
          {report.wave_condition}
        </span>
      </div>
      {report.comment ? (
        <p className="mt-3 text-sm leading-6 text-slate-300">{report.comment}</p>
      ) : null}
      <p className="mt-3 inline-flex items-center gap-1 text-xs text-slate-500">
        <Clock3 size={13} />
        {formatRelativeTime(report.created_at)}
      </p>
    </article>
  );
}

function EmptyConditionPanel() {
  return (
    <div className="mt-6">
      <EmptyConditionsState />
    </div>
  );
}

function formatPlainNumber(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }

  return value.toFixed(value % 1 === 0 ? 0 : 1);
}
