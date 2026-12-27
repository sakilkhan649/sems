"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection, PublicStats } from "@/components/sections/HeroSection";
import { CampusSection } from "@/components/sections/CampusSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { ComparisonSection } from "@/components/sections/ComparisonSection";
import { ImplementationSection } from "@/components/sections/ImplementationSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { api } from "@/lib/api";

export default function HomePage() {
  const [stats, setStats] = useState<PublicStats>({
    total_students: 14,
    total_teachers: 4,
    total_classes: 4,
    attendance_rate: 94.6,
  });

  useEffect(() => {
    api
      .get<PublicStats>("/api/dashboard/public-stats")
      .then((data) => {
        if (data && typeof data.total_students === "number") {
          setStats(data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <HeroSection stats={stats} />
        <CampusSection />
        <FeaturesSection />
        <ComparisonSection />
        <ImplementationSection />
        <TeamSection />
      </main>
      <Footer />
    </div>
  );
}
