import { Lang } from "./types";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNumber(value: number, lang: Lang = "en"): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
  return lang === "bn" ? toBanglaDigits(formatted) : formatted;
}

export function formatCurrency(
  amount: number,
  symbol = "৳",
  lang: Lang = "en"
): string {
  return `${symbol}${formatNumber(amount, lang)}`;
}

export function formatDate(iso?: string | null, lang: Lang = "en"): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const formatted = d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return formatted;
}

export function formatRelativeTime(iso: string, lang: Lang = "en"): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) {
    return lang === "bn" ? `${toBanglaDigits(mins)} মিনিট আগে` : `${mins}m ago`;
  }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return lang === "bn" ? `${toBanglaDigits(hrs)} ঘণ্টা আগে` : `${hrs}h ago`;
  }
  const days = Math.floor(hrs / 24);
  return lang === "bn" ? `${toBanglaDigits(days)} দিন আগে` : `${days}d ago`;
}

export function getGradeBadgeTone(grade: string): "emerald" | "blue" | "amber" | "rose" | "slate" {
  if (grade === "A+" || grade === "A") return "emerald";
  if (grade === "A-" || grade === "B") return "blue";
  if (grade === "C" || grade === "D") return "amber";
  if (grade === "F") return "rose";
  return "slate";
}
