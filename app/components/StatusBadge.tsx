import { clsx } from "clsx";
import type { BeachStatus } from "@/app/types/database";

type StatusBadgeProps = {
  status: BeachStatus;
};

const statusStyles: Record<BeachStatus, string> = {
  Excelente: "border-emerald-300/30 bg-emerald-400/15 text-emerald-200",
  Regular: "border-amber-300/30 bg-amber-400/15 text-amber-100",
  Evitar: "border-rose-300/30 bg-rose-400/15 text-rose-100",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] transition",
        status === "Excelente" && "shadow-[0_0_22px_rgba(52,211,153,0.24)]",
        statusStyles[status]
      )}
    >
      {status}
    </span>
  );
}
