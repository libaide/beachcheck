// BeachCheck Weather Engine v1
//
// Deploy:
//   supabase functions deploy update-beach-conditions
//
// Required secrets:
//   supabase secrets set PROJECT_URL=... SERVICE_ROLE_KEY=...
//
// Invoke manually:
//   supabase functions invoke update-beach-conditions
//
// Later hourly scheduling with Supabase cron:
//   1. Enable pg_cron from the Supabase dashboard if needed.
//   2. Schedule an hourly HTTP request to this Edge Function using the
//      function URL and an authorization header.
//   3. Do not schedule until you are ready for automated ingestion.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

type BeachStatus = "Excelente" | "Regular" | "Evitar";

type Beach = {
  id: string;
  name: string;
  lat: number | null;
  lng: number | null;
};

type HourlyWeather = {
  time?: string[];
  wind_speed_10m?: number[];
  precipitation?: number[];
  uv_index?: number[];
  visibility?: number[];
};

type HourlyMarine = {
  time?: string[];
  wave_height?: number[];
  wave_period?: number[];
  sea_surface_temperature?: number[];
};

type WeatherResponse = {
  hourly?: HourlyWeather;
};

type MarineResponse = {
  hourly?: HourlyMarine;
};

type MetricSnapshot = {
  observedAt: string;
  windSpeed: number | null;
  precipitation: number | null;
  uvIndex: number | null;
  visibility: number | null;
  waveHeight: number | null;
  wavePeriod: number | null;
  waterTemp: number | null;
};

type ScoreResult = {
  score: number;
  status: BeachStatus;
  reasons: string[];
};

const projectUrl = getRequiredSecret("PROJECT_URL");
const serviceRoleKey = getRequiredSecret("SERVICE_ROLE_KEY");

const supabase = createClient(projectUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

function getRequiredSecret(name: string): string {
  const value = Deno.env.get(name);

  if (!value) {
    throw new Error(`Missing required Edge Function secret: ${name}.`);
  }

  return value;
}

Deno.serve(async () => {
  try {
    const { data: beaches, error } = await supabase
      .from("beaches")
      .select("id,name,lat,lng")
      .eq("is_active", true)
      .not("lat", "is", null)
      .not("lng", "is", null);

    if (error) {
      throw error;
    }

    const results = await Promise.all(
      (beaches ?? []).map(async (beach: Beach) => updateBeachCondition(beach))
    );

    return jsonResponse({
      ok: true,
      updated: results.filter((result) => result.ok).length,
      skipped: results.filter((result) => !result.ok).length,
      results,
    });
  } catch (error) {
    return jsonResponse(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

async function updateBeachCondition(beach: Beach) {
  if (beach.lat === null || beach.lng === null) {
    return {
      ok: false,
      beach: beach.name,
      reason: "Missing coordinates",
    };
  }

  const weather = await fetchWeather(beach.lat, beach.lng);
  const marine = await fetchMarine(beach.lat, beach.lng);
  const snapshot = buildSnapshot(weather, marine);
  const score = scoreBeach(snapshot);

  const { error } = await supabase.from("beach_conditions").upsert(
    {
      beach_id: beach.id,
      status: score.status,
      score: score.score,
      wave_height: snapshot.waveHeight,
      wave_period: snapshot.wavePeriod,
      wind_speed: snapshot.windSpeed,
      precipitation: snapshot.precipitation,
      water_temp: snapshot.waterTemp,
      uv_index: snapshot.uvIndex,
      visibility: snapshot.visibility,
      reasons: score.reasons,
      source: "open-meteo",
      observed_at: snapshot.observedAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "beach_id" }
  );

  if (error) {
    return {
      ok: false,
      beach: beach.name,
      reason: error.message,
    };
  }

  return {
    ok: true,
    beach: beach.name,
    status: score.status,
    score: score.score,
  };
}

async function fetchWeather(lat: number, lng: number): Promise<WeatherResponse> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set(
    "hourly",
    "wind_speed_10m,precipitation,uv_index,visibility"
  );
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("timezone", "auto");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open-Meteo weather request failed: ${response.status}`);
  }

  return response.json();
}

async function fetchMarine(lat: number, lng: number): Promise<MarineResponse | null> {
  const url = new URL("https://marine-api.open-meteo.com/v1/marine");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set(
    "hourly",
    "wave_height,wave_period,sea_surface_temperature"
  );
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("timezone", "auto");

  try {
    const response = await fetch(url);

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

function buildSnapshot(
  weather: WeatherResponse,
  marine: MarineResponse | null
): MetricSnapshot {
  const weatherIndex = nearestCurrentHourIndex(weather.hourly?.time);
  const marineIndex = nearestCurrentHourIndex(marine?.hourly?.time);

  return {
    observedAt: toUtcIso(
      weather.hourly?.time?.[weatherIndex] ??
        marine?.hourly?.time?.[marineIndex]
    ),
    windSpeed: getNumber(weather.hourly?.wind_speed_10m, weatherIndex),
    precipitation: getNumber(weather.hourly?.precipitation, weatherIndex),
    uvIndex: getNumber(weather.hourly?.uv_index, weatherIndex),
    visibility: metersToKilometers(getNumber(weather.hourly?.visibility, weatherIndex)),
    waveHeight: getNumber(marine?.hourly?.wave_height, marineIndex),
    wavePeriod: getNumber(marine?.hourly?.wave_period, marineIndex),
    waterTemp: getNumber(marine?.hourly?.sea_surface_temperature, marineIndex),
  };
}

function scoreBeach(snapshot: MetricSnapshot): ScoreResult {
  let score = 100;
  const reasons: string[] = [];

  if (snapshot.waveHeight === null) {
    reasons.push("Wave data unavailable");
  } else if (snapshot.waveHeight >= 1.2) {
    score -= 30;
    reasons.push("Choppy water");
  } else if (snapshot.waveHeight >= 0.5) {
    score -= 15;
    reasons.push("Moderate waves");
  } else {
    reasons.push("Calm waves");
  }

  if (snapshot.windSpeed === null) {
    reasons.push("Wind data unavailable");
  } else if (snapshot.windSpeed >= 35) {
    score -= 25;
    reasons.push("Strong wind");
  } else if (snapshot.windSpeed >= 20) {
    score -= 12;
    reasons.push("Breezy conditions");
  } else {
    reasons.push("Light wind");
  }

  if (snapshot.precipitation === null) {
    reasons.push("Rain data unavailable");
  } else if (snapshot.precipitation >= 5) {
    score -= 25;
    reasons.push("Heavy rain");
  } else if (snapshot.precipitation >= 1) {
    score -= 10;
    reasons.push("Light rain");
  } else {
    reasons.push("No rain");
  }

  if (snapshot.uvIndex !== null && snapshot.uvIndex >= 8) {
    score -= 8;
    reasons.push("High UV");
  }

  const clampedScore = Math.max(0, Math.min(100, score));

  return {
    score: clampedScore,
    status: getStatus(clampedScore),
    reasons,
  };
}

function getStatus(score: number): BeachStatus {
  if (score >= 75) {
    return "Excelente";
  }

  if (score >= 50) {
    return "Regular";
  }

  return "Evitar";
}

function nearestCurrentHourIndex(times: string[] | undefined): number {
  if (!times?.length) {
    return 0;
  }

  const now = Date.now();
  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  times.forEach((time, index) => {
    const distance = Math.abs(new Date(time).getTime() - now);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function getNumber(values: number[] | undefined, index: number): number | null {
  const value = values?.[index];

  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function metersToKilometers(value: number | null): number | null {
  return value === null ? null : Number((value / 1000).toFixed(2));
}

function toUtcIso(value: string | undefined): string {
  if (!value) {
    return new Date().toISOString();
  }

  const date = value.endsWith("Z") ? new Date(value) : new Date(`${value}Z`);

  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
  });
}
