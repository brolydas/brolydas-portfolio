"use client";

import { useRef } from "react";
import { SITE } from "@/data/site";
import { asset } from "@/lib/asset";

/**
 * The menu: the links sit in a soft track, and a colour highlight slides to the one under the pointer, in a
 * different colour for each link. Used in the hero and in the fixed bar that appears after it.
 */
export function Menu({ tab = 0 }: { tab?: number }) {
  const hl = useRef<HTMLSpanElement>(null);
  const go = (e: React.PointerEvent<HTMLAnchorElement>, k: number) => {
    const a = e.currentTarget, h = hl.current!;
    h.style.setProperty("--x", `${a.offsetLeft}px`); h.style.setProperty("--w", `${a.offsetWidth}px`);
    h.style.background = `var(--c${[2, 1, 6, 4][k % 4]})`;
    h.classList.add("on"); a.parentElement!.classList.add("hot");
  };
  const leave = (e: React.PointerEvent<HTMLElement>) => { hl.current!.classList.remove("on"); e.currentTarget.classList.remove("hot"); };
  return (
    <span className="menu" onPointerLeave={leave}>
      <span className="menu-hl" ref={hl} aria-hidden="true" />
      {SITE.nav.map((l, k) => <a key={l} href={`#${l.toLowerCase()}`} tabIndex={tab} onPointerEnter={(e) => go(e, k)}>{l}</a>)}
    </span>
  );
}

/** her name with a round crop of her portrait, used as the logo */
export function Brand({ tab = 0 }: { tab?: number }) {
  return (
    <a className="brand" href="#" tabIndex={tab}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small round crop of the portrait */}
      {SITE.portrait && <img src={asset(SITE.portrait)} alt="" />}
      <span>{SITE.name}</span>
    </a>
  );
}
