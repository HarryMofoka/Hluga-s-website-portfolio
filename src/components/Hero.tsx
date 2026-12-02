"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CtaButton } from "./CtaButton";
import { useCMS } from "@/context/CMSContext";

const BASE_IMG = "/images/hero-base.svg";
const REVEAL_IMG = "/images/hero-reveal.svg";
const SPOTLIGHT_R = 260;

export function Hero() {
  const { config } = useCMS();
  const profile = config.profile;

  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const imgLayer = revealRef.current;
    if (!imgLayer) return;

    // Respect prefers-reduced-motion and skip cursor tracking on touch-only devices
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;

    if (prefersReducedMotion || isCoarsePointer) {
      const staticMask = `radial-gradient(circle ${SPOTLIGHT_R}px at 50% 45%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 100%)`;
      imgLayer.style.webkitMaskImage = staticMask;
      imgLayer.style.maskImage = staticMask;
      return;
    }

    const mouse = { x: -999, y: -999 };
    const smooth = { x: -999, y: -999 };

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let raf = 0;
    const loop = () => {
      smooth.x += (mouse.x - smooth.x) * 0.1;
      smooth.y += (mouse.y - smooth.y) * 0.1;

      // Pure CSS radial-gradient mask — zero per-frame canvas.toDataURL() serialization
      const gradientMask = `radial-gradient(circle ${SPOTLIGHT_R}px at ${smooth.x.toFixed(1)}px ${smooth.y.toFixed(1)}px, rgba(255,255,255,1) 0%, rgba(255,255,255,1) 40%, rgba(255,255,255,0.75) 60%, rgba(255,255,255,0.35) 78%, rgba(255,255,255,0) 100%)`;
      imgLayer.style.webkitMaskImage = gradientMask;
      imgLayer.style.maskImage = gradientMask;

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  const words = (profile?.headline || "Building modern web experiences.").split(" ");

  return (
    <main className="hero">
      <div className="hero-big-text creator-text-animate">
        <h2>{profile?.brand || "HLUGA."}</h2>
      </div>

      <div
        className="hero-base-img hero-image-animate"
        style={{ backgroundImage: `url('${BASE_IMG}')` }}
      />

      <div
        className="hero-reveal-img"
        ref={revealRef}
        style={{ backgroundImage: `url('${REVEAL_IMG}')` }}
      />

      <div className="hero-content">
        <div className="hero-content-inner">
          <h1 className="hero-headline">
            {words.map((word, i) => (
              <span
                key={`${word}-${i}`}
                className="word-reveal"
                style={{ animationDelay: `${1 + i * 0.05}s` }}
              >
                {word}
              </span>
            ))}
          </h1>
          <Link href="/contact" style={{ textDecoration: "none" }}>
            <CtaButton label="Start a project now" className="cta-animate" />
          </Link>
        </div>
      </div>
    </main>
  );
}
