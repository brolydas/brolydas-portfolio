"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Your own selection, Figma-style, across the whole page: hover anything the agents built (any [data-label])
 * and a white box hugs it, tagged "You" with what it is and its size. The box stays on the element while the
 * page scrolls. It waits for the hero to finish building, and only runs with a mouse.
 */
export function Selection() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const b = box.current!;
    let target: HTMLElement | null = null;
    const place = (instant = false) => {
      if (!target) return;
      const r = target.getBoundingClientRect();
      const to = { x: r.left - 5, y: r.top - 5, width: r.width + 10, height: r.height + 10 };
      if (instant) gsap.set(b, to); else gsap.to(b, { ...to, duration: 0.3, ease: "power3.out", overwrite: true });
      b.dataset.label = `${target.dataset.label} · ${Math.round(r.width)}×${Math.round(r.height)}`;
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-label]");
      const ready = !document.querySelector(".hero:not(.is-done)") || !t?.closest(".hero");
      if (!t || !ready || t.classList.contains("giant") || t.closest(".bp")) { target = null; b.classList.remove("on"); return; }
      const first = !b.classList.contains("on");
      target = t; place(first); b.classList.add("on");
    };
    const scroll = () => place(true);
    const leave = () => { target = null; b.classList.remove("on"); };
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("scroll", scroll, { passive: true });
    return () => { document.removeEventListener("pointerover", over); document.documentElement.removeEventListener("pointerleave", leave); removeEventListener("scroll", scroll); };
  }, []);
  return <div className="you" ref={box} aria-hidden="true"><span>You</span></div>;
}
