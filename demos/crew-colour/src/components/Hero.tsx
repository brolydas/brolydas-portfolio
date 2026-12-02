"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import { asset } from "@/lib/asset";
import { AGENT_HTML, NAMES, buildScene, prepare } from "@/lib/build";
import { T } from "@/components/T";
import { Words } from "@/components/Heading";
import { Brand, Menu } from "@/components/Menu";

/**
 * The hero: her first name set huge behind her, her portrait in front, and a few comments pinned round her like
 * notes in a shared design file. When the page opens a crowd of coloured cursors builds it live:
 *   1. the cursors gather while everyone joins
 *   2. guides draw, and every element gets a dashed skeleton in the colour of the cursor that drew it
 *   3. they type her name and the line, scan her portrait in, pin the comments and count the numbers
 *   4. the scaffolding falls away and the cursors leave; the status pill says how long it took
 * Replay runs the build again.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false); // the parts stay hidden until the build has hidden them itself

  useEffect(() => {
    const el = root.current!;
    let ctx: gsap.Context | null = null, killed = false, layer: HTMLElement | null = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { queueMicrotask(() => { setReady(true); setDone(true); }); return; }
    document.fonts.ready.then(() => {
      if (killed) return;
      ctx = gsap.context(() => {
        prepare(el);
        setReady(true);
        const b = buildScene(el, { agents: [...el.querySelectorAll<HTMLElement>(".agent")], cluster: true, status: el.querySelector<HTMLElement>(".status"), layers: SITE.layers, every: 0.05, fillEvery: 0.13, onDone: () => setDone(true) });
        layer = b.layer;
      }, el);
    });
    return () => { killed = true; ctx?.revert(); layer?.remove(); };
  }, [run]);

  return (
    <section className={`hero${ready ? "" : " pre"}${done ? " is-done" : ""}`} ref={root} data-scene="" aria-label={`${SITE.name}, designer`}>
      {/* her first name, huge, behind her */}
      <p className="bigname" aria-hidden="true"><span data-o="1" data-b="type" data-label="Display"><T s={SITE.first} /></span></p>

      {/* her portrait */}
      <div className="portrait" data-o="12" data-b="scan" data-label="Image · cut-out">
        {/* eslint-disable-next-line @next/next/no-img-element -- a cut-out PNG, shown as is */}
        {SITE.portrait ? <img src={asset(SITE.portrait)} alt={SITE.name} /> : <Silhouette />}
      </div>

      {/* the comments pinned round her, each by its own coloured cursor */}
      {SITE.notes.map((n, k) => (
        <span className={`note n${k + 1}`} key={n} data-o={14 + k} data-b="pop" data-label="Comment" style={{ "--c": `var(--c${[2, 1, 6][k % 3]})` } as React.CSSProperties}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z" /></svg>
          <b>{NAMES[[1, 0, 5][k % 3]]}</b>{n}
        </span>
      ))}

      {/* the bar along the top */}
      <header className="nav">
        <span className="nav-brand" data-o="30" data-b="fade" data-label="Logo"><Brand /></span>
        <nav className="links" data-o="31" data-b="fade" data-label="Menu · 4 links" aria-label="Sections"><Menu /></nav>
        <a className="talk" href="#contact" data-o="32" data-b="fade" data-label="Button">{SITE.talk} <span aria-hidden="true">↗</span></a>
      </header>

      {/* the words, bottom left */}
      <div className="copy">
        <p className="hello"><span data-o="2" data-b="type" data-label="Text"><T s={SITE.hello} /></span><i aria-hidden="true" data-o="11" data-b="pop" data-label="Emoji">👋</i></p>
        <h1 className="line"><Words lines={SITE.line} o={3} /></h1>
        <p className="intro" data-o="20" data-b="fade" data-label="Paragraph">{SITE.intro}</p>
        <div className="ctas" data-o="21" data-b="fade" data-label="Buttons">
          <a className="btn" href={SITE.primary.href}>{SITE.primary.label} <span aria-hidden="true">→</span></a>
          <a className="btn ghost" href={SITE.secondary.href}>{SITE.secondary.label}</a>
        </div>
      </div>

      {/* the numbers and availability, bottom right */}
      <div className="side">
        <p className="avail" data-o="22" data-b="fade" data-label="Status"><i />{SITE.available}</p>
        <ul className="stats">
          {SITE.stats.map((s, i) => (
            <li key={s.label} data-o={23 + i} data-b="count" data-label="Number">
              <b data-n={s.value} data-suffix={s.suffix}>{s.value}{s.suffix}</b><span>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* the cursors and their status */}
      <div className="agents" aria-hidden="true">
        {Array.from({ length: SITE.agents }, (_, i) => <div className="agent" key={i} dangerouslySetInnerHTML={{ __html: AGENT_HTML(i) }} />)}
      </div>
      <div className="status" aria-live="polite"><i /><span className="st-text">Everyone&apos;s joining…</span><span className="st-bar"><b /></span></div>

      <button type="button" className={`replay${done ? " on" : ""}`} onClick={() => { setDone(false); setRun((r) => r + 1); }}>
        <span aria-hidden="true">↺</span> Replay the build
      </button>
    </section>
  );
}

/** a drawn stand-in for her portrait until SITE.portrait points at the real cut-out */
function Silhouette() {
  return (
    <svg className="silhouette" viewBox="0 0 300 450" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Portrait placeholder">
      <path d="M150 60c34 0 58 27 58 66 0 22-7 41-18 54 10 3 20 9 26 18l-6 4c42 12 70 34 80 70 8 30 10 90 10 178H0c0-88 2-148 10-178 10-36 38-58 80-70l-6-4c6-9 16-15 26-18-11-13-18-32-18-54 0-39 24-66 58-66z" fill="#3346ff" opacity=".9" />
    </svg>
  );
}
