import { AlertTriangle, Check } from "lucide-react";
import { isWarningReason } from "@/app/lib/condition-format";

type ReasonPillProps = {
  reason: string;
};

export function ReasonPill({ reason }: ReasonPillProps) {
  const warning = isWarningReason(reason);
  const Icon = warning ? AlertTriangle : Check;

  return (
    <span
      className={
        warning
          ? "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 text-sm font-medium text-amber-100"
          : "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 text-sm font-medium text-emerald-100"
      }
    >
      <Icon size={14} strokeWidth={2.5} />
      {reason}
    </span>
  );
}
