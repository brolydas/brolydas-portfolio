"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const scenes = [
  { name: "Games", title: "Tiny Games for Moods", image: "/project_assets/tiny_games_hero.png" },
  { name: "Vision", title: "Abaca Vision Â· concept artwork", image: "/assets/archive/portal.webp" },
  { name: "Design", title: "UXCraft", image: "/project_assets/uxcraft_home.jpg" }
];

export function FieldSequence() {
  return (
    <div className="field-sequence" aria-label="Selected project illustrations">
      <div className="sequence-window">
        {scenes.map(scene => (
          <figure className="sequence-panel" key={scene.name}>
            <img src={scene.image} alt="" loading="lazy" width="1000" height="650" />
            <figcaption><strong>{scene.name}</strong><span>{scene.title}</span></figcaption>
          </figure>
        ))}
        <div className="sequence-progress" aria-hidden="true" />
      </div>
    </div>
  );
}

// Called inside the page's GSAP context, which restores the static layout on pause.
export function animateFieldSections(root: HTMLElement) {
  const sequence = root.querySelector<HTMLElement>(".field-sequence");
  if (!sequence) return;
  const panels = Array.from(sequence.querySelectorAll<HTMLElement>(".sequence-panel"));
  sequence.classList.add("is-scrubbed");
  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: sequence, start: "top top", end: "bottom bottom", scrub: true }
  });
  panels.forEach((panel, i) => {
    if (i > 0) {
      timeline.fromTo(panel, {
        clipPath: "polygon(0 104%,100% 118%,100% 120%,0 120%)"
      }, {
        clipPath: "polygon(0 -18%,100% -4%,100% 100%,0 100%)", duration: 0.75
      }, i - 0.22);
    }
    timeline.fromTo(panel.querySelector("img"), { scale: 1.13, yPercent: 2 },
      { scale: 1, yPercent: -2, duration: 1 }, i);
  });
  timeline.fromTo(".sequence-progress", { scaleX: 0 }, { scaleX: 1, duration: timeline.duration() }, 0);

  const scrub = (selector: string, start = "top 94%", end = "center 48%") => ({
    trigger: root.querySelector(selector), start, end, scrub: true
  });
  gsap.from(".card-deck", {
    y: 65, rotate: -3, transformOrigin: "left bottom", ease: "none",
    scrollTrigger: scrub(".dossier-layout")
  });
  gsap.from(".practice-details details", {
    x: 54, stagger: 0.17, ease: "power2.out",
    scrollTrigger: scrub(".practice-details", "top 95%", "bottom 72%")
  });
  gsap.fromTo(".board-scan", { left: "1%" }, {
    left: "99%", ease: "none", scrollTrigger: scrub(".chamber-board", "top 90%", "bottom 20%")
  });
  gsap.from(".chamber-board", {
    rotate: -5, y: 45, transformOrigin: "left bottom",
    scrollTrigger: scrub(".chamber-board")
  });
  gsap.from(".radial-nav a", {
    x: 50, rotation: 9, transformOrigin: "left center", stagger: 0.16,
    scrollTrigger: scrub(".radial-nav", "top 95%", "center 65%")
  });
  gsap.from(".contact-content h2", {
    clipPath: "inset(0% 0% 100% 0%)", y: 18,
    scrollTrigger: scrub(".contact-content", "top 96%", "center 70%")
  });
  ScrollTrigger.refresh();
}
