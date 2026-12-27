"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

type Tone = "emerald" | "gold" | "blue" | "rose" | "slate";

const TONE_MAP: Record<Tone, { iconBg: string; iconText: string; ring: string }> = {
  emerald: {
    iconBg: "bg-brand-50",
    iconText: "text-brand-700",
    ring: "ring-brand-100",
  },
  gold: {
    iconBg: "bg-amber-50",
    iconText: "text-amber-600",
    ring: "ring-amber-100",
  },
  blue: {
    iconBg: "bg-sky-50",
    iconText: "text-sky-600",
    ring: "ring-sky-100",
  },
  rose: {
    iconBg: "bg-rose-50",
    iconText: "text-rose-600",
    ring: "ring-rose-100",
  },
  slate: {
    iconBg: "bg-slate-100",
    iconText: "text-slate-700",
    ring: "ring-slate-200",
  },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "emerald",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  const styles = TONE_MAP[tone];
  return (
    <div className="card p-5 transition hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${styles.iconBg} ${styles.iconText} ${styles.ring}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
