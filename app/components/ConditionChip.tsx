import { clsx } from "clsx";
import type { ReactNode } from "react";

type ConditionChipProps = {
  children: ReactNode;
  selected?: boolean;
  tone?: "default" | "emerald" | "amber" | "rose";
  asButton?: boolean;
  onClick?: () => void;
};

const toneStyles = {
  default: "border-white/10 bg-white/[0.06] text-slate-200",
  emerald: "border-emerald-300/30 bg-emerald-400/10 text-emerald-100",
  amber: "border-amber-300/30 bg-amber-400/10 text-amber-100",
  rose: "border-rose-300/30 bg-rose-400/10 text-rose-100",
};

export function ConditionChip({
  children,
  selected = false,
  tone = "default",
  asButton = false,
  onClick,
}: ConditionChipProps) {
  const className = clsx(
    "inline-flex min-h-9 items-center justify-center rounded-full border px-3 text-sm font-medium transition",
    selected
      ? "border-emerald-300 bg-emerald-300 text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.22)]"
      : toneStyles[tone],
    asButton && "active:scale-[0.98]"
  );

  if (asButton) {
    return (
      <button className={className} type="button" onClick={onClick}>
        {children}
      </button>
    );
  }

  return <span className={className}>{children}</span>;
}
