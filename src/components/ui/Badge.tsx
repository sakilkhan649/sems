"use client";

import React from "react";

export type BadgeTone = "emerald" | "amber" | "rose" | "blue" | "slate" | "purple";

const STYLES: Record<BadgeTone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  amber: "bg-amber-50 text-amber-700 ring-amber-200/80",
  rose: "bg-rose-50 text-rose-700 ring-rose-200/80",
  blue: "bg-sky-50 text-sky-700 ring-sky-200/80",
  purple: "bg-purple-50 text-purple-700 ring-purple-200/80",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function Badge({
  children,
  tone = "slate",
  className = "",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
