"use client";

import { useEffect, useRef } from "react";
import "./signature-footer.css";

// Each letter is drawn on the same 100 by 140 grid. The second contours cut the counters.
const glyphs = [
  [0, "M0 4H57Q97 4 97 39Q97 59 78 68Q100 75 100 102Q100 140 59 140H0ZM39 36V54H48Q58 54 58 45Q58 36 48 36ZM39 87V107H49Q60 107 60 97Q60 87 49 87Z"],
  [103, "M0 4H56Q99 4 99 48Q99 76 72 83Q90 86 96 112L102 140H58L50 109Q48 98 40 98V140H0ZM40 38V62H48Q59 62 59 50Q59 38 48 38Z"],
  [209, "M0 55Q0 1 50 1Q100 1 100 55V89Q100 143 50 143Q0 143 0 89ZM36 70Q36 86 50 86Q64 86 64 70Q64 55 50 55Q36 55 36 70Z"],
  [312, "M0 4H42V99H85V140H0Z"],
  [391, "M0 4H44L54 43L65 4H109L77 86V140H33V86Z"],
  [526, "M0 4H46Q103 4 103 69Q103 140 46 140H0ZM40 59V85H48Q60 85 60 72Q60 59 48 59Z"],
  [632, "M0 57Q0 1 50 1Q100 1 100 57V140H59V112H41V140H0ZM39 68Q39 80 50 80Q61 80 61 68Q61 56 50 56Q39 56 39 68Z"],
  [735, "M97 4V42H49Q41 42 41 48Q41 53 51 55L68 59Q100 67 100 96Q100 140 51 140H2V101H53Q61 101 61 95Q61 90 51 88L32 83Q0 75 0 45Q0 4 46 4Z"],
] as const;
const WIDTH = 844;
const TOP = 6;
const GLYPH_HEIGHT = 140;
// The SVG, particle canvas and pointer map share this bottom-edge crop.
const HEIGHT = TOP + GLYPH_HEIGHT * 0.75;
const INK = "#f5ecda";
const tile = 4;

export function SignatureFooter({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button || paused) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const artwork = new Path2D();
    for (const [x, d] of glyphs) artwork.addPath(new Path2D(d), new DOMMatrix().translate(x + 4, TOP));
    const dots = [];
    for (let y = TOP; y < TOP + GLYPH_HEIGHT; y += tile) {
      for (let x = 4; x < WIDTH; x += tile) {
        // Include boundary tiles so curved edges break away with the rest of the letter.
        if (![0, 2, 4].some(dx => [0, 2, 4].some(dy => ctx.isPointInPath(artwork, x + dx, y + dy, "evenodd")))) continue;
        const hash = Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663);
        const seed = (hash >>> 0) / 4294967296;
        const noise = ((Math.imul(hash, 1597334677) >>> 0) / 4294967296);
        dots.push({ x, y, seed, noise });
      }
    }
    const particles = dots;
    let pointerX = -1000, pointerY = -1000, strength = 0;
    let hovering = false, visible = false, raf = 0, started = -Infinity;
    let previous = 0;
    function draw(now: number) {
      raf = 0;
      if (!ctx || !canvas || !button || !visible || media.matches) return;
      const dt = Math.min(70, now - previous);
      previous = now;
      const elapsed = Math.max(0, now - started) / 1900;
      const sweeping = elapsed < 1;
      strength += ((hovering ? 1 : 0) - strength) * (1 - Math.exp(-dt / 95));
      if (!sweeping && strength < .005 && !hovering) {
        button.classList.remove("signature-moving");
        return;
      }
      ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = INK;
      ctx.fill(artwork, "evenodd");
      const waveX = -150 + elapsed * (WIDTH + 300);
      const dust = new Path2D();
      for (const p of particles) {
        const front = waveX + .26 * (p.y - TOP) + (p.noise - .5) * 40;
        const wave = sweeping ? Math.max(0, 1 - Math.abs(p.x - front) / 105) : 0;
        const touch = strength * Math.max(0, 1 - Math.hypot(p.x - pointerX, p.y - pointerY) / 82);
        const force = Math.max(wave * .95, touch);
        if (force < .035 + p.seed * .22) continue;
        ctx.clearRect(p.x, p.y, tile, tile);
        const drift = force * force;
        const size = tile * (1 - force * (.32 + p.noise * .46));
        const x = p.x + drift * ((p.noise - .34) * 96 + Math.sin(now / 430 + p.seed * 18) * 10);
        const y = p.y - drift * (18 + p.seed * 87);
        dust.rect(x, y, size, size);
      }
      ctx.fill(dust);
      button.classList.add("signature-moving");
      raf = requestAnimationFrame(draw);
    }
    function requestDraw() {
      if (!raf && visible && !media.matches) raf = requestAnimationFrame(draw);
    }
    function replay() { started = performance.now(); requestDraw(); }
    function point(e: PointerEvent) {
      if (!button || e.pointerType === "touch") return;
      const r = button.getBoundingClientRect();
      pointerX = (e.clientX - r.left) * WIDTH / r.width;
      pointerY = (e.clientY - r.top) * HEIGHT / r.height;
      hovering = true;
      requestDraw();
    }
    function leave() { hovering = false; requestDraw(); }
    function reset() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; hovering = false; strength = 0; started = -Infinity;
      button?.classList.remove("signature-moving");
    }
    const resize = new ResizeObserver(() => {
      const r = button.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * ratio));
      canvas.height = Math.max(1, Math.round(r.height * ratio));
      requestDraw();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) replay(); else reset();
    }, {threshold: .25});
    resize.observe(button);
    observer.observe(button);
    button.addEventListener("pointermove", point);
    button.addEventListener("pointerleave", leave);
    button.addEventListener("click", replay);
    media.addEventListener("change", reset);
    return () => {
      reset(); resize.disconnect(); observer.disconnect();
      button.removeEventListener("pointermove", point);
      button.removeEventListener("pointerleave", leave);
      button.removeEventListener("click", replay);
      media.removeEventListener("change", reset);
    };
  }, [paused]);

  return <footer id="footer" className="signature-footer">
    <div className="signature-links">
      <span>Game testing / Design / AI</span>
      <a href="https://github.com/brolydas" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      <a href="#top">Back to the beginning ↑</a>
    </div>
    <button ref={buttonRef} className="signature-name" type="button" aria-label="Broly Das — replay particle effect" title="Broly Das">
      <svg preserveAspectRatio="none" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        {glyphs.map(([x,d]) => <path key={x} transform={`translate(${x + 4} ${TOP})`} d={d} fillRule="evenodd"/>)}
      </svg>
      <canvas ref={canvasRef} aria-hidden="true"/>
    </button>
  </footer>;
}
