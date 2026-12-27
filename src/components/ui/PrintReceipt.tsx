"use client";

import React from "react";
import { CheckCircle2, Printer, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { FeeInvoice } from "@/lib/types";

export function PrintReceipt({ invoice }: { invoice: FeeInvoice }) {
  const { school } = useAuth();
  const { lang, t } = useLanguage();
  const payment = invoice.payment;

  return (
    <div className="print-container rounded-2xl border border-slate-200 bg-white p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <img
            src={school.logo_url || "/images/logo.webp"}
            alt={school.name_en}
            className="h-12 w-12 rounded-xl bg-white p-0.5 object-contain ring-1 ring-slate-200"
          />
          <div>
            <h4 className="text-lg font-bold text-slate-900">
              {pickText(lang, school.name_en, school.name_bn)}
            </h4>
            <p className="text-xs text-slate-500">
              {pickText(lang, school.address_en, school.address_bn)}
            </p>
            <p className="text-xs text-slate-500">
              {school.phone} • EIIN: {school.eiin}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.paid}
          </span>
          <p className="mt-2 font-mono text-xs font-semibold text-slate-700">
            {payment?.receipt_no || invoice.invoice_no}
          </p>
          <p className="text-[11px] text-slate-400">
            {formatDate(payment?.paid_at || invoice.due_date, lang)}
          </p>
        </div>
      </div>

      {/* Student & Transaction Metadata */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {lang === "bn" ? "শিক্ষার্থীর তথ্য" : "Student Details"}
          </p>
          <p className="mt-1 font-bold text-slate-900">
            {pickText(lang, invoice.student_name, invoice.student_name_bn)}
          </p>
          <p className="text-xs text-slate-600">
            {pickText(lang, invoice.class_name_en, invoice.class_name_bn)} • ID:{" "}
            {invoice.student_code}
          </p>
          {invoice.guardian_name && (
            <p className="mt-1 text-xs text-slate-500">
              {lang === "bn" ? "অভিভাবক" : "Guardian"}: {invoice.guardian_name}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {lang === "bn" ? "পেমেন্ট তথ্য" : "Payment Details"}
          </p>
          <p className="mt-1 font-bold uppercase text-brand-700">
            {payment?.method || "ONLINE"}
          </p>
          <p className="font-mono text-xs text-slate-600">
            TXN: {payment?.transaction_id || "-"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Invoice: {invoice.invoice_no}
          </p>
        </div>
      </div>

      {/* Line Item */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">{lang === "bn" ? "বিবরণ" : "Description"}</th>
              <th className="px-4 py-3">{lang === "bn" ? "মাস" : "Period"}</th>
              <th className="px-4 py-3 text-right">{lang === "bn" ? "টাকা" : "Amount"}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-100">
              <td className="px-4 py-3.5 font-medium text-slate-800">
                {pickText(lang, invoice.title_en, invoice.title_bn)}
              </td>
              <td className="px-4 py-3.5 text-slate-500">{invoice.month_label || "-"}</td>
              <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                {formatCurrency(invoice.amount, school.currency_symbol, lang)}
              </td>
            </tr>
          </tbody>
          <tfoot className="border-t border-slate-200 bg-brand-50/60">
            <tr>
              <td colSpan={2} className="px-4 py-3 text-right font-bold text-slate-800">
                {lang === "bn" ? "মোট পরিশোধিত" : "Total Paid"}
              </td>
              <td className="px-4 py-3 text-right text-base font-bold text-brand-800">
                {formatCurrency(invoice.amount, school.currency_symbol, lang)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Verification Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>
            {lang === "bn"
              ? "SEMS দ্বারা স্বয়ংক্রিয়ভাবে যাচাইকৃত ডিজিটাল রসিদ (স্বাক্ষর নিষ্প্রয়োজন)"
              : "Auto-verified digital receipt generated by SEMS (no signature required)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary no-print py-2"
        >
          <Printer className="h-4 w-4" />
          {t.printReceipt}
        </button>
      </div>
    </div>
  );
}
