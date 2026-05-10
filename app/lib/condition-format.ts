import type { BeachCondition } from "@/app/types/database";

const warningTerms = [
  "alto",
  "alta",
  "choppy",
  "fuerte",
  "heavy",
  "lluvia",
  "moderate",
  "rain",
  "unavailable",
  "viento",
  "warning",
];

export function formatMetric(value: number | null | undefined, unit: string) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }

  return `${value.toFixed(value % 1 === 0 ? 0 : 1)} ${unit}`;
}

export function formatUpdatedTime(condition: BeachCondition | null | undefined) {
  return formatRelativeTime(condition?.observed_at ?? condition?.updated_at);
}

export function formatRelativeTime(value: string | null | undefined) {
  if (!value) {
    return "Sin actualizar";
  }

  const timestamp = new Date(value).getTime();

  if (Number.isNaN(timestamp)) {
    return "Sin actualizar";
  }

  const minutes = Math.max(1, Math.round((Date.now() - timestamp) / 60000));

  if (minutes < 60) {
    return `Hace ${minutes} min`;
  }

  const hours = Math.round(minutes / 60);

  if (hours < 24) {
    return `Hace ${hours} h`;
  }

  const days = Math.round(hours / 24);
  return `Hace ${days} d`;
}

export function isWarningReason(reason: string) {
  const normalized = reason.toLowerCase();
  return warningTerms.some((term) => normalized.includes(term));
}
