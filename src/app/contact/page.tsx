"use client";

import { useState, type FormEvent } from "react";
import { useRevealOnScroll } from "@/hooks/use-reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { ArrowIcon } from "@/components/CtaButton";
import { useCMS } from "@/context/CMSContext";

export default function ContactPage() {
  useRevealOnScroll();
  const { config } = useCMS();
  const { profile, socials, services } = config;

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    project: "",
    message: "",
    website: "", // honeypot
  });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || `Something went wrong. You can email ${profile.email} directly.`,
        });
      } else {
        setStatus({
          type: "success",
          text:
            data.message ||
            "Thanks! Your project brief has been received. I'll reply within two working days.",
        });
        setForm({ name: "", email: "", project: "", message: "", website: "" });
      }
    } catch {
      setStatus({
        type: "error",
        text: `Network error sending your brief. Please email ${profile.email} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="section page-top">
        <span className="eyebrow reveal-up">Contact</span>
        <h1 className="section-title reveal-up">
          Let&apos;s build <span>something.</span>
        </h1>
        <p className="section-lead reveal-up delay-1">
          Tell me what you&apos;re making and where it&apos;s stuck. I reply to every enquiry within
          two working days, usually with a few questions and a rough sense of scope.
        </p>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="grid-2">
          <div className="prose-block reveal-up">
            <h2 className="block-title">Direct</h2>
            <a href={`mailto:${profile.email}`} className="text-link">
              {profile.email}
            </a>
            <p style={{ marginTop: 8 }}>
              Based in {profile.location}, working with clients across South Africa and remotely
              beyond it. Available for fixed-scope builds, retainers and short rescue sprints.
            </p>
            <div>
              <span className="eyebrow" style={{ marginTop: 24 }}>
                Elsewhere
              </span>
              <div className="tag-list">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="tag"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <span className="eyebrow" style={{ marginTop: 24 }}>
                Currently
              </span>
              <ul className="check-list">
                <li>Taking on new projects from next month</li>
                <li>Two retainer slots open for 2026</li>
                <li>Typical project start: 2 — 3 weeks from brief</li>
              </ul>
            </div>
          </div>

          <div className="reveal-up delay-1">
            <h2 className="block-title" style={{ marginBottom: 24 }}>
              Send a brief
            </h2>
            <form className="contact-form" onSubmit={onSubmit}>
              {/* Honeypot field hidden from human users */}
              <div style={{ display: "none" }} aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="name">Your name</label>
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="project">Project type</label>
                <input
                  id="project"
                  list="service-options"
                  placeholder="Frontend Development"
                  value={form.project}
                  onChange={(e) => setForm({ ...form, project: e.target.value })}
                />
                <datalist id="service-options">
                  {services.map((s) => (
                    <option key={s.slug} value={s.name} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label htmlFor="message">What are you building?</label>
                <textarea
                  id="message"
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="cta-button"
                style={{ cursor: submitting ? "wait" : "pointer" }}
              >
                <span className="cta-bg" />
                <span className="cta-text">{submitting ? "Sending..." : "Send enquiry"}</span>
                <span className="cta-circle">
                  <ArrowIcon />
                </span>
              </button>
              {status && (
                <p
                  className="form-status"
                  role={status.type === "error" ? "alert" : "status"}
                  style={{ color: status.type === "error" ? "#e53e3e" : undefined }}
                >
                  {status.text}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
