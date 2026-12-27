"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpenCheck,
  GraduationCap,
  Lock,
  Mail,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { pickText } from "@/lib/i18n";

const DEMO_ACCOUNTS = [
  {
    key: "principal",
    email: "principal@sems.edu.bd",
    password: "principal123",
    route: "/dashboard/principal",
    icon: ShieldCheck,
    tone: "border-emerald-200 hover:bg-emerald-50",
    iconTone: "bg-emerald-100 text-emerald-700",
  },
  {
    key: "admin",
    email: "admin@sems.edu.bd",
    password: "admin123",
    route: "/dashboard/admin",
    icon: Settings,
    tone: "border-purple-200 hover:bg-purple-50",
    iconTone: "bg-purple-100 text-purple-700",
  },
  {
    key: "teacher",
    email: "teacher@sems.edu.bd",
    password: "teacher123",
    route: "/dashboard/teacher",
    icon: BookOpenCheck,
    tone: "border-sky-200 hover:bg-sky-50",
    iconTone: "bg-sky-100 text-sky-700",
  },
  {
    key: "student",
    email: "student@sems.edu.bd",
    password: "student123",
    route: "/dashboard",
    icon: GraduationCap,
    tone: "border-amber-200 hover:bg-amber-50",
    iconTone: "bg-amber-100 text-amber-700",
  },
] as const;

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, school, user } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const [identifier, setIdentifier] = useState("principal@sems.edu.bd");
  const [password, setPassword] = useState("principal123");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const demoKey = params.get("demo");
    if (demoKey) {
      const match = DEMO_ACCOUNTS.find((a) => a.key === demoKey);
      if (match) {
        setIdentifier(match.email);
        setPassword(match.password);
      }
    }
  }, [params]);

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const performLogin = async (email: string, pass: string, target = "/dashboard") => {
    setError("");
    setSubmitting(true);
    try {
      const loggedUser = await login(email, pass);
      toast(
        lang === "bn"
          ? `স্বাগতম, ${loggedUser.full_name_bn || loggedUser.full_name}!`
          : `Welcome back, ${loggedUser.full_name}!`,
        "success"
      );
      if (target) {
        router.push(target);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
      toast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(identifier, password, "/dashboard");
  };

  const roleLabels = {
    principal: t.rolePrincipal,
    admin: t.roleAdmin,
    teacher: t.roleTeacher,
    student: t.roleStudent,
  };

  return (
    <div className="bg-emerald-grid flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backHome}
        </Link>
        <LanguageToggle />
      </div>

      <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-12">
        {/* Login Card */}
        <div className="card p-7 sm:p-9 lg:col-span-6">
          <div className="flex items-center gap-3">
            <img
              src={school.logo_url || "/images/logo.webp"}
              alt={school.name_en}
              className="h-12 w-12 rounded-xl bg-white p-0.5 object-contain ring-1 ring-slate-200"
            />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{t.loginTitle}</h1>
              <p className="text-xs text-slate-500">
                {pickText(lang, school.name_en, school.name_bn)}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">{t.loginSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">{t.emailOrUsername}</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="input-field pl-10"
                  placeholder="principal@sems.edu.bd"
                />
              </div>
            </div>

            <div>
              <label className="label-text">{t.password}</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3"
            >
              {submitting ? t.signingIn : t.signInBtn}
            </button>
          </form>
        </div>

        {/* One-Click Demo Selector */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-card backdrop-blur sm:p-7">
            <h2 className="text-base font-bold text-slate-900">{t.quickDemoTitle}</h2>
            <p className="mt-1 text-xs text-slate-500">{t.quickDemoHint}</p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.key}
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setIdentifier(acc.email);
                      setPassword(acc.password);
                      performLogin(acc.email, acc.password, acc.route);
                    }}
                    className={`flex flex-col items-start gap-2 rounded-2xl border bg-white p-4 text-left transition ${acc.tone}`}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${acc.iconTone}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {roleLabels[acc.key]}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {acc.email}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400">
                        pw: {acc.password}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <LoginContent />
    </Suspense>
  );
}
