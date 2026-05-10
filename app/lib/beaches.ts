"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseClient } from "@/app/lib/supabase/client";
import type {
  Beach,
  BeachCondition,
  BeachStatus,
  BeachWithCondition,
  NewReport,
  Report,
} from "@/app/types/database";

const mockBeaches: BeachWithCondition[] = [
  {
    id: "mock-miramar",
    slug: "playa-miramar",
    name: "Playa Miramar",
    location: "Centro costero",
    lat: 15.7889,
    lng: -86.7939,
    is_active: true,
    created_at: null,
    updated_at: null,
    latest_condition: {
      id: "condition-miramar",
      beach_id: "mock-miramar",
      status: "Excelente",
      score: 92,
      wave_height: 0.4,
      wave_period: 7.2,
      wind_speed: 9,
      precipitation: 0,
      water_temp: 28.5,
      uv_index: 8,
      visibility: 10,
      reasons: ["Oleaje bajo", "Viento suave", "Sin lluvia reciente"],
      observed_at: null,
      updated_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    },
    latest_reports: [
      {
        id: "report-miramar-1",
        beach_id: "mock-miramar",
        rating: 5,
        water_quality: "Clara",
        wave_condition: "Calma",
        crowd_level: "Poca gente",
        tags: ["agua-clara"],
        comment: "Agua clara cerca de la orilla.",
        created_at: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "mock-la-barra",
    slug: "playa-la-barra",
    name: "Playa La Barra",
    location: "Desembocadura",
    lat: 15.7956,
    lng: -86.7777,
    is_active: true,
    created_at: null,
    updated_at: null,
    latest_condition: {
      id: "condition-la-barra",
      beach_id: "mock-la-barra",
      status: "Regular",
      score: 64,
      wave_height: 0.9,
      wave_period: 6.1,
      wind_speed: 19,
      precipitation: 1.8,
      water_temp: 28.1,
      uv_index: 6,
      visibility: 6,
      reasons: ["Corriente media", "Viento moderado", "Lluvia ligera"],
      observed_at: null,
      updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    },
    latest_reports: [
      {
        id: "report-barra-1",
        beach_id: "mock-la-barra",
        rating: 3,
        water_quality: "Algo turbia",
        wave_condition: "Corriente media",
        crowd_level: "Moderado",
        tags: ["corriente"],
        comment: "La corriente se siente mas fuerte cerca de la barra.",
        created_at: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "mock-sambo-creek",
    slug: "sambo-creek",
    name: "Sambo Creek",
    location: "Costa este",
    lat: 15.8163,
    lng: -86.6754,
    is_active: true,
    created_at: null,
    updated_at: null,
    latest_condition: {
      id: "condition-sambo",
      beach_id: "mock-sambo-creek",
      status: "Excelente",
      score: 86,
      wave_height: 0.5,
      wave_period: 7.8,
      wind_speed: 12,
      precipitation: 0.2,
      water_temp: 28.7,
      uv_index: 7,
      visibility: 9,
      reasons: ["Oleaje suave", "Buena visibilidad", "Baja precipitacion"],
      observed_at: null,
      updated_at: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    },
    latest_reports: [],
  },
  {
    id: "mock-playa-peru",
    slug: "playa-peru",
    name: "Playa Perú",
    location: "Sector oeste",
    lat: 15.7873,
    lng: -86.8123,
    is_active: true,
    created_at: null,
    updated_at: null,
    latest_condition: {
      id: "condition-peru",
      beach_id: "mock-playa-peru",
      status: "Evitar",
      score: 38,
      wave_height: 1.6,
      wave_period: 5.4,
      wind_speed: 27,
      precipitation: 6.4,
      water_temp: 27.9,
      uv_index: 4,
      visibility: 3,
      reasons: ["Oleaje fuerte", "Viento alto", "Lluvia acumulada"],
      observed_at: null,
      updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    latest_reports: [
      {
        id: "report-peru-1",
        beach_id: "mock-playa-peru",
        rating: 2,
        water_quality: "Con residuos",
        wave_condition: "Fuerte",
        crowd_level: "Poca gente",
        tags: ["oleaje-fuerte"],
        comment: "Mejor esperar a que baje el oleaje.",
        created_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
    ],
  },
];

function normalizeStatus(status: string | null | undefined): BeachStatus {
  if (status === "Excelente" || status === "Regular" || status === "Evitar") {
    return status;
  }

  return "Regular";
}

function normalizeReasons(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((reason): reason is string => typeof reason === "string");
  }

  return [];
}

function normalizeCondition(row: Record<string, unknown>): BeachCondition {
  return {
    id: String(row.id),
    beach_id: String(row.beach_id),
    status: normalizeStatus(row.status as string | null | undefined),
    score: Number(row.score ?? 0),
    wave_height:
      row.wave_height === null || row.wave_height === undefined
        ? null
        : Number(row.wave_height),
    wave_period:
      row.wave_period === null || row.wave_period === undefined
        ? null
        : Number(row.wave_period),
    wind_speed:
      row.wind_speed === null || row.wind_speed === undefined
        ? null
        : Number(row.wind_speed),
    precipitation:
      row.precipitation === null || row.precipitation === undefined
        ? null
        : Number(row.precipitation),
    water_temp:
      row.water_temp === null || row.water_temp === undefined
        ? null
        : Number(row.water_temp),
    uv_index:
      row.uv_index === null || row.uv_index === undefined
        ? null
        : Number(row.uv_index),
    visibility:
      row.visibility === null || row.visibility === undefined
        ? null
        : Number(row.visibility),
    reasons: normalizeReasons(row.reasons),
    observed_at: (row.observed_at as string | null | undefined) ?? null,
    updated_at: (row.updated_at as string | null | undefined) ?? null,
  };
}

function latestByBeach<
  T extends {
    beach_id: string;
    created_at?: string | null;
    observed_at?: string | null;
    updated_at?: string | null;
  },
>(
  rows: T[],
  dateField: "created_at" | "observed_at" | "updated_at"
) {
  return rows.reduce<Record<string, T>>((latest, row) => {
    const existing = latest[row.beach_id];
    const rowTime = new Date(row[dateField] ?? 0).getTime();
    const existingTime = new Date(existing?.[dateField] ?? 0).getTime();

    if (!existing || rowTime > existingTime) {
      latest[row.beach_id] = row;
    }

    return latest;
  }, {});
}

export async function getBeachConditions(): Promise<BeachWithCondition[]> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return mockBeaches;
  }

  const [{ data: beaches, error: beachesError }, { data: conditions, error: conditionsError }, { data: reports, error: reportsError }] =
    await Promise.all([
      supabase.from("beaches").select("*").order("name"),
      supabase.from("beach_conditions").select("*").order("observed_at", { ascending: false }),
      supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(20),
    ]);

  if (beachesError || conditionsError || reportsError || !beaches?.length) {
    return mockBeaches;
  }

  const latestConditions = latestByBeach(
    (conditions ?? []).map((condition) => normalizeCondition(condition)),
    "observed_at"
  );
  const reportsByBeach = (reports ?? []).reduce<Record<string, Report[]>>((grouped, report) => {
    grouped[report.beach_id] = [...(grouped[report.beach_id] ?? []), report];
    return grouped;
  }, {});

  return beaches.map((beach: Beach) => ({
    ...beach,
    latest_condition: latestConditions[beach.id] ?? null,
    latest_reports: reportsByBeach[beach.id]?.slice(0, 2) ?? [],
  }));
}

export async function getBeachBySlug(slug: string): Promise<BeachWithCondition | null> {
  const beaches = await getBeachConditions();
  return beaches.find((beach) => beach.slug === slug) ?? null;
}

export async function getLatestReports(beachId?: string): Promise<Report[]> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    const reports = mockBeaches.flatMap((beach) => beach.latest_reports);
    return beachId ? reports.filter((report) => report.beach_id === beachId) : reports;
  }

  const query = supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  const { data, error } = beachId ? await query.eq("beach_id", beachId) : await query;

  if (error) {
    const reports = mockBeaches.flatMap((beach) => beach.latest_reports);
    return beachId ? reports.filter((report) => report.beach_id === beachId) : reports;
  }

  return data ?? [];
}

export async function createReport(input: NewReport) {
  const supabase = getSupabaseClient();

  if (!input.beach_id || !input.water_quality || !input.wave_condition || !input.crowd_level) {
    return {
      ok: false,
      message: "Completa los campos principales del reporte.",
    };
  }

  if (!supabase || input.beach_id.startsWith("mock-")) {
    return {
      ok: true,
      message: "Reporte recibido en modo demo.",
    };
  }

  const { error } = await supabase.from("reports").insert({
    beach_id: input.beach_id,
    rating: input.rating ?? null,
    water_quality: input.water_quality,
    wave_condition: input.wave_condition,
    crowd_level: input.crowd_level,
    tags: input.tags ?? [],
    comment: input.comment?.trim() || null,
  });

  if (error) {
    return {
      ok: false,
      message: "No se pudo enviar el reporte. Intenta de nuevo.",
    };
  }

  revalidatePath("/");
  revalidatePath("/report");

  return {
    ok: true,
    message: "Reporte enviado. Gracias por aportar contexto local.",
  };
}
