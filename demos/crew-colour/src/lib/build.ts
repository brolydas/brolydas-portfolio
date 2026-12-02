import gsap from "gsap";
import { TEAM } from "@/data/site";

/**
 * The build engine: a crowd of multiplayer cursors builds a part of the page, the way a team builds in a shared
 * file. Every cursor has its own colour, and everything it draws (guides, skeletons, labels, the scan line) is
 * drawn in that colour, so you can follow each one.
 *   1. (hero only) the cursors gather in a cluster while the page is scanned
 *   2. guides and crosshairs draw; each element gets a dashed skeleton labelled with its size
 *   3. the cursors fill the skeletons one by one
 *   4. the scaffolding falls away and the cursors leave
 * An element joins the build with data-b, which says how it is built:
 *   type   letters typed one by one (the text must be split into .ch spans, see <T>)
 *   fade   appears, rising a little           scan    an image or block scanned in from the top
 *   pop    a sticker slapped on: it springs in and settles at its own CSS rotate
 *   count  a number counting up (data-n, data-suffix, data-pad)
 *   line   a bar or highlight drawn from the left
 * data-label names it on its skeleton, data-o orders it (otherwise page order). Every element is measured
 * where it ends up, so the same build works at any size.
 */
type Pt = { x: number; y: number };
type Box = Pt & { w: number; h: number };
const rnd = (i: number, k = 1) => (((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1) + 1) % 1;

/** the cursor colours, in turn (see --c1…--c6 in globals.css) */
export const COLORS = ["#ff4d2e", "#2f4bff", "#9ad600", "#ff5fc8", "#ffb800", "#00b884"];
/** the names on the cursors' tags: the first names in TEAM (site.ts) */
export const NAMES = TEAM.map((t) => t.name.split(" ")[0]);

/** the elements a scene builds: its own [data-b] (not a nested scene's), in build order */
export function partsOf(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("[data-b]")]
    .filter((p) => p.closest("[data-scene]") === root)
    .map((p, i) => ({ p, o: p.dataset.o ? +p.dataset.o : 1000 + i }))
    .sort((a, b) => a.o - b.o)
    .map((x) => x.p);
}

/** hide everything a scene will build (no layout changes, so it can still be measured) */
export function prepare(root: HTMLElement) {
  partsOf(root).forEach((p) => {
    const k = p.dataset.b;
    if (k === "type") gsap.set(p.querySelectorAll(".ch"), { opacity: 0 });
    else if (k === "scan") gsap.set(p, { clipPath: "inset(0 0 100% 0)" });
    else if (k === "line") gsap.set(p, { scaleX: 0, transformOrigin: "0 50%" });
    else gsap.set(p, { opacity: 0 });
  });
}

/** one cursor: its colour, an arrow and (every other one) a name tag */
export const AGENT_HTML = (i: number) =>
  `<span class="ripple"></span><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z"/></svg>${i % 2 === 0 && i / 2 < NAMES.length ? `<span class="tag">${NAMES[i / 2]}</span>` : ""}`;
/** a named cursor (every other one) wears its person's colour, the same as on their card in the team section */
export const agentColor = (i: number) => COLORS[(i % 2 === 0 ? i / 2 : (i - 1) / 2 + 3) % COLORS.length];

type Opts = {
  /** cursor elements to use (the hero's); otherwise `count` are made for this build */
  agents?: HTMLElement[]; count?: number;
  /** gather the cursors in a cluster first (the hero) */
  cluster?: boolean;
  /** the status pill to report into, its label, and how many layers it counts */
  status?: HTMLElement | null; label?: string; layers?: number;
  /** pace: seconds between skeletons and between fills */
  every?: number; fillEvery?: number;
  onDone?: () => void;
};

export function buildScene(root: HTMLElement, o: Opts = {}) {
  const R = root.getBoundingClientRect(), W = R.width, H = R.height;
  const box = (e: Element): Box => {
    // measured without its own turn (stickers are rotated), so skeletons sit square on it
    const he = e as HTMLElement, r0 = he.style.rotate; he.style.rotate = "0deg";
    const r = e.getBoundingClientRect(); he.style.rotate = r0;
    return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height };
  };
  const parts = partsOf(root), boxes = parts.map(box);
  const chars = new Map(parts.map((p) => [p, [...p.querySelectorAll<HTMLElement>(".ch")].map((c) => ({ c, b: box(c) }))]));

  // the scaffolding layer, with its own cursors unless given some (removed again when the build ends)
  const layer = document.createElement("div"); layer.className = "bp bp-made"; root.appendChild(layer);
  const make = (cls: string, html = "", c?: string) => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; if (c) d.style.setProperty("--c", c); layer.appendChild(d); return d; };
  const agents = o.agents ?? Array.from({ length: o.count ?? 10 }, (_, i) => make("agent", AGENT_HTML(i), agentColor(i)));
  agents.forEach((a, i) => a.style.setProperty("--c", agentColor(i)));
  const N = agents.length;

  const uniq = (a: number[]) => a.map(Math.round).sort((x, y) => x - y).filter((v, i, s) => !i || v - s[i - 1] > 24);
  const ys = uniq(boxes.flatMap((b) => [b.y, b.y + b.h])).filter((y) => y > 8 && y < H - 8).slice(0, 10);
  const xs = uniq(boxes.flatMap((b) => [b.x, b.x + b.w])).filter((x) => x > 8 && x < W - 8).slice(0, 9);
  const hLines = ys.map((y, i) => { const l = make("guide h", "", agentColor(i)); gsap.set(l, { y, width: W, scaleX: 0, transformOrigin: "0 50%" }); return l; });
  const vLines = xs.map((x, i) => { const l = make("guide v", "", agentColor(i + 3)); gsap.set(l, { x, height: H, scaleY: 0, transformOrigin: "50% 0" }); return l; });
  const crosses = xs.flatMap((x, i) => ys.filter((_, j) => (i + j) % 3 === 0).map((y) => ({ x, y }))).slice(0, 14)
    .map(({ x, y }, i) => { const c = make("cross", "+", agentColor(i + 1)); gsap.set(c, { x, y, opacity: 0, scale: 0.4 }); return c; });
  // each skeleton is drawn, labelled and filled in the colour of the cursor that drew it
  const skel = parts.map((p, i) => {
    const b = boxes[i], s = make("sk", `<span>${p.dataset.label || p.dataset.b} · ${Math.round(b.w)}×${Math.round(b.h)}</span>`, agentColor(i % N));
    gsap.set(s, { x: b.x, y: b.y, width: b.w, height: b.h, opacity: 0 });
    return s;
  });
  const scan = make("scanline"); gsap.set(scan, { opacity: 0 });

  // the cursors wait just off the edges of their part of the page
  const edge = (i: number): Pt => { const a = rnd(i) * Math.PI * 2; return { x: W / 2 + Math.cos(a) * W * 0.75, y: Math.min(H, innerHeight) / 2 + Math.sin(a) * Math.min(H, innerHeight) * 0.85 }; };
  agents.forEach((a, i) => gsap.set(a, { ...edge(i), opacity: 1 }));

  const tl = gsap.timeline({ onComplete: () => { layer.remove(); o.onDone?.(); } });
  const move = (i: number, p: Pt, t: number, d = 0.55, ease = "power3.inOut") => {
    tl.to(agents[i], { x: p.x, duration: d, ease: "power2.inOut" }, t);
    tl.to(agents[i], { y: p.y, duration: d, ease }, t);
  };
  const click = (i: number, t: number) => { const r = agents[i].querySelector(".ripple"); if (r) tl.fromTo(r, { scale: 0.2, opacity: 0.8 }, { scale: 1, opacity: 0, duration: 0.5, ease: "power2.out" }, t); };

  const st = o.status, stText = st?.querySelector<HTMLElement>(".st-text"), stBar = st?.querySelector<HTMLElement>(".st-bar b");
  const layers = o.layers ?? parts.length * 7;
  const say = (s: string) => { if (stText) stText.textContent = s; };

  // 1 · gather (hero only)
  let T2 = 0.15;
  if (st) { tl.call(() => { st.classList.remove("ok"); say(o.cluster ? "Everyone's joining…" : `Building ${o.label ?? ""} · 0/${layers} layers`); }, undefined, 0); tl.fromTo(st, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0); }
  if (o.cluster) {
    agents.forEach((_, i) => move(i, { x: W / 2 + (rnd(i, 2) - 0.5) * 170, y: H * 0.46 + (rnd(i, 3) - 0.5) * 120 }, rnd(i, 4) * 0.25, 0.75, "power3.out"));
    T2 = 0.95;
  }
  const every = o.every ?? 0.05, fillEvery = o.fillEvery ?? 0.1;
  const T3 = T2 + 0.6 + Math.min(parts.length, 14) * every;

  // 2 · guides and skeletons
  const counter = { v: 0 };
  if (st) tl.to(counter, { v: layers, duration: T3 - T2 + parts.length * fillEvery + 0.5, ease: "power1.inOut", onUpdate: () => { say(`${o.cluster ? `${N} people` : `Building ${o.label ?? ""}`} · ${Math.round(counter.v)}/${layers} layers`); if (stBar) stBar.style.transform = `scaleX(${counter.v / layers})`; } }, T2);
  tl.to(hLines, { scaleX: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, T2);
  tl.to(vLines, { scaleY: 1, duration: 0.7, stagger: 0.04, ease: "power3.inOut" }, T2 + 0.08);
  tl.to(crosses, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.025, ease: "back.out(3)" }, T2 + 0.4);
  parts.forEach((_, i) => {
    const a = i % N, b = boxes[i], t = T2 + i * every;
    move(a, { x: b.x, y: b.y }, t, 0.45);
    tl.fromTo(skel[i], { opacity: 0, clipPath: "inset(0 100% 100% 0)" }, { opacity: 1, clipPath: "inset(-26px -4px -4px -4px)", duration: 0.38, ease: "power2.inOut" }, t + 0.45);
    move(a, { x: b.x + b.w, y: b.y + b.h }, t + 0.45, 0.38, "power2.inOut");
  });
  for (let i = parts.length; i < N && crosses.length; i++) { const c = crosses[i % crosses.length]; move(i, { x: +gsap.getProperty(c, "x") + 6, y: +gsap.getProperty(c, "y") + 6 }, T2 + 0.2 + (i - parts.length) * 0.04, 0.6); }

  // 3 · fill, one by one
  parts.forEach((p, i) => {
    const a = (i + Math.ceil(N / 2)) % N, b = boxes[i], t = T3 + i * fillEvery, k = p.dataset.b;
    if (k === "type") {
      const cs = chars.get(p)!; if (!cs.length) return;
      const step = Math.min(0.045, 0.55 / cs.length);
      move(a, { x: cs[0].b.x, y: cs[0].b.y + cs[0].b.h * 0.8 }, Math.max(0, t - 0.4), 0.4);
      cs.forEach(({ c, b: cb }, j) => { tl.set(c, { opacity: 1 }, t + j * step); tl.set(agents[a], { x: cb.x + cb.w + 2, y: cb.y + cb.h * 0.8 }, t + j * step); });
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + cs.length * step);
    } else if (k === "scan") {
      move(a, { x: b.x + b.w / 2, y: b.y }, Math.max(0, t - 0.4), 0.4);
      tl.set(scan, { x: b.x - b.w * 0.04, y: b.y, width: b.w * 1.08, opacity: 1, "--c": agentColor(a) }, t);
      tl.to(p, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power2.inOut" }, t);
      tl.to(scan, { y: b.y + b.h, duration: 0.9, ease: "power2.inOut" }, t);
      move(a, { x: b.x + b.w / 2, y: b.y + b.h * 0.92 }, t, 0.9, "power2.inOut");
      tl.to(scan, { opacity: 0, duration: 0.25 }, t + 0.9);
      tl.to(skel[i], { opacity: 0, duration: 0.4 }, t + 0.6);
    } else if (k === "pop") {
      move(a, { x: b.x + b.w * 0.7, y: b.y + b.h * 0.7 }, Math.max(0, t - 0.4), 0.4);
      click(a, t);
      tl.fromTo(p, { scale: 0, opacity: 1, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.7, ease: "back.out(2.4)", clearProps: "transform" }, t);
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.15);
    } else if (k === "count") {
      const n = p.matches("[data-n]") ? p : p.querySelector<HTMLElement>("[data-n]")!, to = +(n.dataset.n || 0), c = { v: 0 };
      move(a, { x: b.x + b.w * 0.8, y: b.y + b.h * 0.4 }, Math.max(0, t - 0.4), 0.4);
      click(a, t);
      tl.to(p, { opacity: 1, duration: 0.3 }, t);
      tl.to(c, { v: to, duration: 0.9, ease: "power2.out", onUpdate: () => { const v = Math.round(c.v); n.textContent = (n.dataset.pad ? String(v).padStart(+n.dataset.pad || 2, "0") : String(v)) + (n.dataset.suffix || ""); } }, t);
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.3);
    } else if (k === "line") {
      move(a, { x: b.x, y: b.y + b.h / 2 }, Math.max(0, t - 0.4), 0.4);
      tl.to(p, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, t);
      move(a, { x: b.x + b.w, y: b.y + b.h / 2 }, t, 0.6, "power2.inOut");
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.3);
    } else {
      move(a, { x: b.x + b.w / 2, y: b.y + b.h / 2 }, Math.max(0, t - 0.4), 0.4);
      click(a, t);
      tl.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }, t);
      tl.to(skel[i], { opacity: 0, duration: 0.3 }, t + 0.2);
    }
  });

  // 4 · the scaffolding falls away, the cursors leave, the status reports
  const T4 = T3 + parts.length * fillEvery + 0.35;
  tl.to([...hLines, ...vLines], { opacity: 0, duration: 0.5, stagger: 0.015 }, T4);
  tl.to(crosses, { opacity: 0, scale: 0.4, duration: 0.3, stagger: 0.012 }, T4);
  agents.forEach((_, i) => move(i, edge(i + 7), T4 + 0.05 + rnd(i, 5) * 0.25, 0.7, "power2.in"));
  tl.to(agents, { opacity: 0, duration: 0.3 }, T4 + 0.65); // gone, even where the page is taller than the screen
  if (st) {
    tl.call(() => { say(o.cluster ? `Built together in ${(T4 + 0.3).toFixed(1)}s · ${layers} layers` : `Built ${o.label ?? ""} · ${layers} layers`); if (stBar) stBar.style.transform = "scaleX(1)"; st.classList.add("ok"); }, undefined, T4 + 0.15);
    tl.to(st, { opacity: 0, y: 12, duration: 0.45 }, T4 + 1.3);
  }
  tl.to({}, { duration: 0.1 }, T4 + 1.4);
  return { tl, layer, T4 };
}
