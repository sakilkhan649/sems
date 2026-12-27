"use client";

import React from "react";

export function BarTrendChart({
  data,
  maxValue = 100,
  unit = "%",
  colorClass = "bg-brand-600",
}: {
  data: Array<{ label: string; value: number; sublabel?: string }>;
  maxValue?: number;
  unit?: string;
  colorClass?: string;
}) {
  const safeMax = Math.max(maxValue, ...data.map((d) => d.value), 1);

  return (
    <div className="flex h-48 items-end justify-between gap-2.5 pt-6">
      {data.map((item, idx) => {
        const pct = Math.max(6, Math.round((item.value / safeMax) * 100));
        return (
          <div key={idx} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex h-36 w-full max-w-[44px] items-end justify-center rounded-xl bg-slate-100 p-1">
              <div
                className={`w-full rounded-lg transition-all duration-500 ${colorClass} group-hover:opacity-90`}
                style={{ height: `${pct}%` }}
                title={`${item.label}: ${item.value}${unit}`}
              />
              <span className="pointer-events-none absolute -top-6 rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-sm transition group-hover:opacity-100">
                {item.value}
                {unit}
              </span>
            </div>
            <div className="text-center">
              <p className="text-[11px] font-semibold text-slate-600">{item.label}</p>
              {item.sublabel && (
                <p className="text-[10px] text-slate-400">{item.sublabel}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function HorizontalDistributionChart({
  items,
  colorPalette = ["#047857", "#059669", "#10b981", "#d97706", "#0284c7"],
}: {
  items: Array<{ label: string; value: number }>;
  colorPalette?: string[];
}) {
  const total = Math.max(
    items.reduce((sum, x) => sum + x.value, 0),
    1
  );
  const maxVal = Math.max(...items.map((x) => x.value), 1);

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => {
        const widthPct = Math.max(8, Math.round((item.value / maxVal) * 100));
        const sharePct = Math.round((item.value / total) * 100);
        const color = colorPalette[idx % colorPalette.length];
        return (
          <div key={item.label + idx}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{item.label}</span>
              <span className="font-medium text-slate-500">
                {item.value} ({sharePct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${widthPct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FinanceCompareBars({
  income,
  expense,
  incomeLabel,
  expenseLabel,
  formatFn,
}: {
  income: number;
  expense: number;
  incomeLabel: string;
  expenseLabel: string;
  formatFn: (v: number) => string;
}) {
  const max = Math.max(income, expense, 1);
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="font-semibold text-emerald-800">{incomeLabel}</span>
          <span className="font-bold text-emerald-700">{formatFn(income)}</span>
        </div>
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-emerald-50">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${Math.max(4, Math.round((income / max) * 100))}%` }}
          />
        </div>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="font-semibold text-rose-800">{expenseLabel}</span>
          <span className="font-bold text-rose-700">{formatFn(expense)}</span>
        </div>
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-rose-50">
          <div
            className="h-full rounded-full bg-rose-500 transition-all duration-500"
            style={{ width: `${Math.max(4, Math.round((expense / max) * 100))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
