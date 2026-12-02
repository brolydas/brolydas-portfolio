"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE } from "@/data/site";
import { Brand, Menu } from "@/components/Menu";

/** Smooth scrolling (Lenis) kept in step with ScrollTrigger; off for reduced motion. */
export function Smooth() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09 });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    // in-page links glide
    const go = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = a?.getAttribute("href");
      if (!a || !id || id === "#") return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t as HTMLElement, { offset: -20, duration: 1.4 });
    };
    document.addEventListener("click", go);
    return () => { document.removeEventListener("click", go); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}

/** A slim pill nav that appears once the hero has scrolled away. */
export function FixedNav() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(scrollY > innerHeight * 0.85);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <nav className={`pill-nav${on ? " on" : ""}`} aria-label="Sections" aria-hidden={!on}>
      <Brand tab={on ? 0 : -1} />
      <Menu tab={on ? 0 : -1} />
      <a className="pn-talk" href="#contact" tabIndex={on ? 0 : -1}>{SITE.talk} ↗</a>
    </nav>
  );
}
