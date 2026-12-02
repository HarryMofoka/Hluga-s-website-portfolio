"use client";

import React from "react";
import Link from "next/link";
import { useRevealOnScroll } from "@/hooks/use-reveal";
import { Hero } from "@/components/Hero";
import { WorkList } from "@/components/WorkList";
import { ContactSection, SiteFooter } from "@/components/SiteFooter";
import { HeroMonolith3D } from "@/components/three/HeroMonolith3D";
import { useCMS } from "@/context/CMSContext";
import type { SectionConfig } from "../../CMS/types";

export default function Home() {
  useRevealOnScroll();
  const { config } = useCMS();

  const { profile, projects, services, experiences, stats, sections } = config;
  const featuredProjects = projects?.filter((p) => p.featured) || [];

  const orderedSections: SectionConfig[] = [...(sections || [])]
    .filter((s) => s.enabled !== false)
    .sort((a, b) => a.order - b.order);

  const renderSection = (sec: SectionConfig): React.ReactNode => {
    switch (sec.id) {
      case "hero":
        return <Hero key={sec.id} />;

      case "about":
        return (
          <section key={sec.id} id="about" className="about-section">
            <h2 className="section-title reveal-up">
              {sec.title || "About"} <span>{sec.subtitle || "Me"}</span>
            </h2>
            <div className="about-content">
              <div className="about-text reveal-up delay-1">
                {profile.bio ||
                  `Hi, I'm ${profile.name}. I'm a frontend developer based in ${profile.location}.`}
              </div>
              <div className="about-stats">
                {stats?.map((s) => (
                  <div key={s.label} className="stat-item reveal-up delay-2">
                    <span className="stat-num">{s.num}</span>
                    <span className="stat-label">{s.label}</span>
                  </div>
                ))}
                <Link href="/about" className="text-link on-dark reveal-up delay-3">
                  Read the full story →
                </Link>
              </div>
            </div>
            <div style={{ marginTop: 48 }}>
              <HeroMonolith3D />
            </div>
          </section>
        );

      case "work":
        return (
          <section key={sec.id} id="work" className="section">
            <div className="section-head">
              <h2 className="section-title reveal-up">
                {sec.title || "Selected"} <span>{sec.subtitle || "Work"}</span>
              </h2>
              <Link href="/work" className="text-link reveal-up delay-1">
                View all projects →
              </Link>
            </div>
            <WorkList items={featuredProjects} />
          </section>
        );

      case "services":
        return (
          <section key={sec.id} id="services" className="section">
            <div className="section-head">
              <h2 className="section-title reveal-up">
                {sec.title || "My"} <span>{sec.subtitle || "Services"}</span>
              </h2>
              <Link href="/services" className="text-link reveal-up delay-1">
                How I work →
              </Link>
            </div>
            <div className="services-list">
              {services?.map((s, i) => (
                <div
                  key={s.slug + i}
                  className={`service-item reveal-up${i ? ` delay-${i}` : ""}`}
                >
                  <span className="service-name">{s.name}</span>
                  <span className="service-desc">{s.desc}</span>
                </div>
              ))}
            </div>
          </section>
        );

      case "experience":
        return (
          <section key={sec.id} id="experience" className="section">
            <div className="section-head">
              <h2 className="section-title reveal-up">
                {sec.title || "My"} <span>{sec.subtitle || "Experience"}</span>
              </h2>
              <Link href="/experience" className="text-link reveal-up delay-1">
                Full timeline →
              </Link>
            </div>
            <div className="experience-list">
              {experiences?.slice(0, 2).map((e, i) => (
                <div
                  key={e.role + i}
                  className={`exp-item reveal-up${i ? ` delay-${i}` : ""}`}
                >
                  <span className="exp-year">{e.year}</span>
                  <div className="exp-details">
                    <span className="exp-role">{e.role}</span>
                    <span className="exp-company">{e.company}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case "contact":
        return (
          <React.Fragment key={sec.id}>
            <ContactSection />
            <SiteFooter />
          </React.Fragment>
        );

      default:
        return null;
    }
  };

  return <>{orderedSections.map((sec) => renderSection(sec))}</>;
}
