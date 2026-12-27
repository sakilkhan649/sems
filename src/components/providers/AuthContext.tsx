"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getStoredToken, setStoredToken } from "@/lib/api";
import { SchoolSettings, UserSummary } from "@/lib/types";

interface AuthContextValue {
  user: UserSummary | null;
  school: SchoolSettings;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<UserSummary>;
  logout: () => void;
  refreshSchool: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const DEFAULT_SCHOOL: SchoolSettings = {
  id: 1,
  name_en: "Shaheen Islamic School",
  name_bn: "শাহীন ইসলামিক স্কুল",
  tagline_en: "Excellence in Modern & Islamic Education",
  tagline_bn: "আধুনিক ও ইসলামিক শিক্ষায় উৎকর্ষতার অনন্য প্রতিষ্ঠান",
  address_en: "Gazipur Sadar, Gazipur-1700, Bangladesh",
  address_bn: "গাজীপুর সদর, গাজীপুর-১৭০০, বাংলাদেশ",
  phone: "+880 1853-648887",
  email: "info@shaheenislamic.edu.bd",
  website: "https://sems-portal.vercel.app",
  eiin: "108942",
  established_year: "2014",
  academic_year: "2026",
  currency_symbol: "৳",
  logo_url: "/images/logo.webp",
  primary_color: "#047857",
  default_monthly_fee: 1500,
  principal_name_en: "Mawlana Abdul Karim",
  principal_name_bn: "মাওলানা আব্দুল করিম",
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [school, setSchool] = useState<SchoolSettings>(DEFAULT_SCHOOL);
  const [loading, setLoading] = useState(true);

  const refreshSchool = useCallback(async () => {
    try {
      const data = await api.get<SchoolSettings>("/api/settings");
      if (data && data.name_en) {
        setSchool(data);
      }
    } catch {
      // Fall back to default branding if backend is unreachable
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const me = await api.get<UserSummary>("/api/auth/me");
      setUser(me);
    } catch {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.all([refreshSchool(), refreshUser()]);
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshSchool, refreshUser]);

  const login = async (identifier: string, password: string): Promise<UserSummary> => {
    const res = await api.post<{ access_token: string; user: UserSummary }>(
      "/api/auth/login",
      { identifier, password }
    );
    setStoredToken(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, school, loading, login, logout, refreshSchool, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
