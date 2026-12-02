"use client";

import Link from "next/link";
import { CtaButton } from "./CtaButton";
import { useCMS } from "@/context/CMSContext";

export function ContactSection({
  title = (
    <>
      Let&apos;s build
      <br />
      something.
    </>
  ),
}: {
  title?: React.ReactNode;
}) {
  return (
    <section id="contact" className="contact-section">
      <div className="contact-content">
        <h2 className="contact-title reveal-up">{title}</h2>
        <Link
          href="/contact"
          style={{ textDecoration: "none" }}
          className="reveal-up delay-1"
        >
          <CtaButton label="Get in touch" />
        </Link>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const { config } = useCMS();
  const { profile, socials } = config;

  return (
    <footer className="site-footer">
      <div className="footer-divider reveal-up" />
      <div className="footer-content reveal-up delay-1">
        <div className="footer-block">
          <span className="footer-label">Version</span>
          <span className="footer-text">2026 © Edition</span>
        </div>
        <div className="footer-block">
          <span className="footer-label">Local Time</span>
          <span className="footer-text">{profile.location}</span>
        </div>
        <div className="footer-block socials-block">
          <span className="footer-label">Socials</span>
          <div className="socials-list">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
