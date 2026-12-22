import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  accent?: "green" | "gold" | "amber" | "rose" | "slate";
  icon?: ReactNode;
}

const ACCENT_STYLES = {
  green: "bg-[#eaf5ef] text-[#0b4f32] border-emerald-900/10",
  gold: "bg-[#fbf6e6] text-[#7a5a12] border-[#c99a2e]/30",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  rose: "bg-rose-50 text-rose-800 border-rose-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatCard({
  label,
  value,
  hint,
  accent = "green",
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
          {label}
        </p>
        <p className="font-display text-2xl sm:text-3xl font-bold text-[#063723] mt-1.5">
          {value}
        </p>
        {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      </div>
      {icon && (
        <div
          className={`h-11 w-11 shrink-0 rounded-xl border flex items-center justify-center ${ACCENT_STYLES[accent]}`}
        >
          {icon}
        </div>
      )}
    </div>
  );
}
