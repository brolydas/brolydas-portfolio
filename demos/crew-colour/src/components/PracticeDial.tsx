"use client";

import { memo, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import "./practice-dial.css";

const practices = [
  { name: "Game testing", color: "#772439", text: "I play through edge cases, retrace the steps and capture what the player saw. A good bug report makes the next playtest easier." },
  { name: "AI integration", color: "#904827", text: "I explore how machines perceive a scene and choose a response. My Abaca computer vision work is one starting point for that practice." },
  { name: "Interface design", color: "#285e66", text: "I design browsing flows, typography and motion. UXCraft is where I try those interactions in the browser and refine how they feel." }
];

const gazeStops = [0, 20, -17, 0];

// Frame offsets in the 79-frame menu excerpt. The final turn returns to games.
const turns = [[10, 22], [29, 40], [49, 59]];
const stops = [0.07, 0.32, 0.57];
function dialPosition(frame: number) {
  return turns.reduce((angle, [start, end]) => {
    const t = Math.max(0, Math.min(1, (frame - start) / (end - start)));
    return angle + t * t * (3 - 2 * t);
  }, 0);
}

const DialArt = memo(function DialArt() {
  return <svg className="dial-art" viewBox="-210 -210 420 420" aria-hidden="true">
    <defs>
      <pattern id="dial-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M0 0V4" stroke="#e7ddc4" strokeWidth="1" opacity=".65"/></pattern>
      <clipPath id="dial-aperture"><path d="M-78 1Q0 -64 78 1Q0 65 -78 1Z"/></clipPath>
    </defs>
    <g fill="none" stroke="currentColor">
      {[199,188,182,165,146,129].map((r,i)=><circle key={r} r={r} opacity={i%2 ? .85 : .43} strokeWidth={i===2?2:1}/>)}
      <g className="dial-counter-ring">
        {Array.from({length:96},(_,i)=><path key={i} d={i%4===0?"M0 -184v12l2 -4":"M0 -181v5"} transform={`rotate(${i*3.75})`}/>)}
        {["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"].map((n,i)=><text key={n} transform={`rotate(${i*30})`} x="0" y="-151" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12" fontFamily="Georgia">{n}</text>)}
      </g>
      {Array.from({length:42},(_,i)=><path key={i} d={`M0 -50V-${i%3===0?122:104}`} opacity=".32" transform={`rotate(${i*360/42})`}/>)}
      <g className="dial-triangle">
        <path d="M-158 -91.2H158L0 182.4Z" fill="#15181a" strokeWidth="2.4"/>
        <path d="M-151 -87H151L0 174Z" strokeWidth=".8"/>
        <path d="M-128 -74H128L0 148Z" fill="#1d2020" strokeWidth="1.8"/>
        {[0,120,240].map(n=><g key={n} transform={`rotate(${n})`}><path d="M0 166v-18m-5 5 5 6 5-6"/><circle cy="163" r="1.6"/></g>)}
        {Array.from({length:31},(_,i)=><path key={i} d={`M${(i-15)*8.1} -72 L0 140`} opacity=".24"/>)}
      </g>
      <g className="dial-eye-opening">
        <path d="M-85 5Q-5 -83 84 -2Q8 -55 -85 5Z" fill="currentColor" stroke="none"/>
        <path d="M-80 4Q-1 -66 80 2Q0 72 -80 4Z" fill="#bcbaa9" strokeWidth="2"/>
        <g clipPath="url(#dial-aperture)"><path d="M-80 -40H80v90H-80Z" fill="url(#dial-hatch)"/>
          <g className="dial-gaze"><circle r="39" fill="#292e2c" strokeWidth="3"/>
            {Array.from({length:48},(_,i)=><path key={i} d={`M0 -18l2 -${i%3===0?18:13}`} opacity=".65" transform={`rotate(${i*7.5})`}/>)}
            <circle r="19" fill="#101315"/><circle cx="-8" cy="-8" r="4" fill="currentColor"/>
          </g>
        </g>
        <path d="M-83 6Q-4 77 80 8M-65 22Q0 68 64 22" opacity=".7"/>
      </g>
    </g>
  </svg>;
});

// The fan shares its pivot and inner radius with the visible outer ring of DialArt.
function PracticeFan({position, active, select}: {
  position: number; active: number; select: (index: number) => void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({width: 750, height: 600, radius: 200});
  useEffect(() => {
    const el = menu.current;
    const dial = el?.parentElement?.querySelector<SVGSVGElement>(".dial-art");
    if (!el || !dial) return;
    const measure = () => setSize({
      width: el.clientWidth, height: el.clientHeight, radius: dial.clientWidth * 199 / 420
    });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(dial);
    measure();
    return () => observer.disconnect();
  }, []);
  const {width, height, radius} = size;
  const center = height / 2;
  const half = Math.atan2(Math.max(31, Math.min(height * .09, width * .115)), width);
  const point = (angle: number) => [radius * Math.cos(angle), center + radius * Math.sin(angle)];
  function sector(lane: number) {
    const top = (2 * lane - 1) * half;
    const bottom = (2 * lane + 1) * half;
    return `M${point(top)} L${width},${center + width * Math.tan(top)}
      L${width},${center + width * Math.tan(bottom)} L${point(bottom)}
      A${radius},${radius} 0 0 0 ${point(top)} Z`;
  }
  const labelX = radius + (width - radius) * .52;
  return <div ref={menu} className="dial-menu" role="group" aria-label="Choose a practice">
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="dial-fan">
      <defs><pattern id="fan-hatching" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
        <path d="M0 0V7" stroke="#fff4dc" strokeOpacity=".11"/>
      </pattern></defs>
      <g aria-hidden="true" pointerEvents="none">
        <path className="dial-ribbon" d={sector(0)} fill="var(--sector)"/>
        <path d={sector(0)} fill="url(#fan-hatching)"/>
        {[-3,-1,1,3].map(edge => {
          const angle = edge * half;
          const [x,y] = point(angle);
          return <g key={edge}><path d={`M${x},${y} L${width},${center + width * Math.tan(angle)}`} stroke="#d4c9af" opacity=".48"/>
            <circle cx={x} cy={y} r="2.4" fill="#e0d8c6"/></g>;
        })}
      </g>
      {practices.map((practice, i) => {
        const lane = ((i - position + 4.5) % 3) - 1.5;
        const degrees = 2 * half * lane * 180 / Math.PI;
        const opacity = Math.min(1, (1.5 - Math.abs(lane)) * 4);
        return <g key={practice.name} role="button" tabIndex={0} aria-label={practice.name}
          aria-pressed={active === i} className="dial-option" opacity={opacity}
          onClick={() => select(i)} onKeyDown={event => {
            if (event.key === "Enter" || event.key === " ") {event.preventDefault(); select(i);}
          }}>
          <path className="dial-hit" d={sector(lane)} fill="transparent"/>
          <text transform={`rotate(${degrees} 0 ${center})`} x={labelX} y={center}
            textAnchor="middle" dominantBaseline="central">{practice.name}</text>
        </g>;
      })}
    </svg>
  </div>;
}

export function PracticeDial({paused}: {paused: boolean}) {
  const section = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger|null>(null);
  const [frame, setFrame] = useState(0);
  useEffect(()=>{
    const el = section.current;
    if (!el || paused) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", ()=>{
      el.classList.add("dial-live");
      const ctx = gsap.context(()=>{
        gsap.from(".dial-instrument", {scale:.66, xPercent:-22, opacity:0, ease:"power2.out",scrollTrigger:{trigger:el,start:"top 96%",end:"top 18%",scrub:true}});
        gsap.from(".dial-menu", {clipPath:"inset(0 100% 0 0)",ease:"none",scrollTrigger:{trigger:el,start:"top 84%",end:"top 10%",scrub:true}});
        trigger.current=ScrollTrigger.create({trigger:el,start:"top top",end:"bottom bottom",refreshPriority:-1,onUpdate:self=>setFrame(self.progress*78),onRefresh:self=>setFrame(self.progress*78)});
      },el);
      ScrollTrigger.refresh();
      return ()=>{el.classList.remove("dial-live");ctx.revert();trigger.current=null;setFrame(0);};
    });
    return ()=>media.revert();
  },[paused]);
  const position = dialPosition(frame);
  const active = Math.round(position)%3;
  const mode = practices[active];
  const turn = position % 1;
  const gaze = gazeStops[Math.floor(position)] * (1 - turn) + gazeStops[Math.ceil(position)] * turn;
  const select = (i:number)=>{
    if (i === active) return;
    const target=trigger.current;
    if(target) window.scrollTo({top:target.start+(target.end-target.start)*stops[i],behavior:"instant"});
    else setFrame(stops[i]*78);
  };
  return <section ref={section} id="practice" className="practice-dial" aria-labelledby="practice-title">
    <div className="dial-stage" style={{"--turn":`${-position*120}deg`,"--counter":`${position*17}deg`,"--gaze":`${gaze}px`,"--sector":mode.color} as React.CSSProperties}>
      <div className="dial-composition">
        <div className="dial-heading"><h2 id="practice-title">The way<br/><em>I work.</em></h2></div>
        <div className="dial-instrument"><DialArt/></div>
        <PracticeFan position={position} active={active} select={select}/>
        <div className="dial-reading"><p key={mode.name}>{mode.text}</p><span className="dial-hint">Scroll or choose a practice</span></div>
      </div>
    </div>
    <noscript>{practices.map(p=><p key={p.name}><strong>{p.name}. </strong>{p.text}</p>)}</noscript>
  </section>;
}
