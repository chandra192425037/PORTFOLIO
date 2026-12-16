import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { ChromeText } from './ChromeText';

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_CARDS = [
  {
    year: '2021',
    key: 'BEGINNING',
    lines: ['First syntax lines', 'Curious foundations', 'Late-night builds'],
    img: 'projects/DSA-PROJECT.png',
    leftPct: 19.5,
    topPct: 30,
    wPct: 10.5,
    z: 10,
  },
  {
    year: '2022',
    key: 'EXPLORATION',
    lines: ['Systems & logic', 'Algorithms depth', 'Clean code craft'],
    img: 'projects/OS-PROJECT.png',
    leftPct: 30.0,
    topPct: 37,
    wPct: 11.2,
    z: 12,
  },
  {
    year: '2023',
    key: 'PRACTICE',
    lines: ['ML foundations', 'Vision pipelines', 'Endurance sprints'],
    img: 'projects/FODS-PROJECT.png',
    leftPct: 41.2,
    topPct: 43,
    wPct: 12.0,
    z: 14,
  },
  {
    year: '2024',
    key: 'GROWTH',
    lines: ['Real projects', 'Deep learning', 'Real benchmarks'],
    img: 'projects/CV-PROJECT.png',
    leftPct: 53.0,
    topPct: 47,
    wPct: 12.8,
    z: 16,
  },
  {
    year: '2025',
    key: 'OPPORTUNITIES',
    lines: ['Cloud & security', 'NLP verification', 'Production ships'],
    img: 'projects/CLOUD-PROJECT.png',
    leftPct: 66.2,
    topPct: 51,
    wPct: 13.8,
    z: 18,
  },
  {
    year: '2026',
    key: 'NEXT CHAPTER',
    lines: ['Agentic systems', 'Bigger impact', 'Still building'],
    img: 'back-view-amber.png',
    isWarmBack: true,
    leftPct: 80.5,
    topPct: 53,
    wPct: 15.2,
    z: 20,
  },
];

// Nodes in 1280x720 SVG coordinates along exact circular descending arc
const SVG_NODES = [
  { x: 250, y: 120 },
  { x: 384, y: 182 },
  { x: 528, y: 226 },
  { x: 678, y: 254 },
  { x: 846, y: 270 },
  { x: 1030, y: 274 },
];

const DIAL_PIVOT = { x: 895, y: 34 };

const CAPABILITIES = [
  {
    num: '01',
    title: 'Agentic AI & Autonomous Workflows',
    detail:
      'Static taint guardrails, rule-chained emergency dispatch, and multi-stage LLM orchestration with verifiable tool execution.',
  },
  {
    num: '02',
    title: 'Computer Vision & Real-Time Inference',
    detail:
      'Monsoon road hazard detectors, LiDAR point-cloud spatializers, and INT8 quantized edge FPS profilers.',
  },
  {
    num: '03',
    title: 'Cloud Security & Auditing Systems',
    detail:
      'Multi-region failover autoscalers, RSA-2048 encrypted voting suites, and static/dynamic Chrome extension threat scanners.',
  },
  {
    num: '04',
    title: 'NLP & Fact-Checking Systems',
    detail:
      'Hybrid salience extraction, redundancy pruning, and claim-level verification pipelines against source documents.',
  },
  {
    num: '05',
    title: 'Interactive 3D Interfaces',
    detail:
      'Three.js & GLSL visualization engines for loss manifolds, 3D flood basins, B+Tree indexes, and substation graphs.',
  },
];

/**
 * Prompt 3: A JOURNEY THROUGH TIME (Amber / Gold / Sepia exact /ref2 match) + WHAT I BUILD 01-05
 */
export function JourneyThroughTime() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(5); // 2026 default active & largest
  const [hovering, setHovering] = useState(false);
  const [activeCap, setActiveCap] = useState<string | null>('01');

  useEffect(() => {
    if (hovering) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % JOURNEY_CARDS.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [hovering]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.cap-row',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cap-list',
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, section);
    return () => ctx.revert();
  }, []);

  const targetNode = SVG_NODES[activeIdx] ?? SVG_NODES[5];

  // Clock dial ticks around arc center (895, -144), radius 338
  const dialCx = 895;
  const dialCy = -144;
  const dialR = 338;
  const ticks = Array.from({ length: 48 }, (_, idx) => {
    const deg = 28 + (idx / 47) * 124;
    const rad = (deg * Math.PI) / 180;
    const r0 = dialR - (idx % 4 === 0 ? 14 : 7);
    const r1 = dialR;
    return {
      x1: dialCx + Math.cos(rad) * r0,
      y1: dialCy + Math.sin(rad) * r0,
      x2: dialCx + Math.cos(rad) * r1,
      y2: dialCy + Math.sin(rad) * r1,
      major: idx % 4 === 0,
    };
  });

  return (
    <section
      id="journey"
      ref={sectionRef}
      style={{
        background:
          'radial-gradient(ellipse at 50% 62%, rgba(120,60,10,0.22), #060403 70%)',
      }}
      className="relative z-10 w-full py-16 sm:py-24 overflow-hidden bg-[#060403]"
    >
      {/* 16:9 Cinema Stage */}
      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        style={{
          background:
            'radial-gradient(ellipse at 12% 10%, rgba(255,154,60,0.16), transparent 46%), radial-gradient(ellipse at 48% 92%, rgba(120,60,10,0.38), #060403 72%)',
          boxShadow: 'inset 0 0 90px rgba(255,154,60,0.08)',
        }}
        className="relative max-w-[1380px] mx-auto aspect-[16/9] min-h-[600px] rounded-2xl border border-[#ff9a3c]/20 overflow-hidden"
      >
        {/* Subtle top-left editorial Cinzel title + mono pillar list */}
        <div className="pointer-events-none select-none absolute left-6 sm:left-10 top-6 sm:top-9 z-30">
          <div className="font-mono-tech text-[9px] uppercase tracking-[0.38em] text-[#ff9a3c] mb-2">
            04 · CHRONOLOGY
          </div>
          <h2 className="font-cinzel font-normal text-[16px] sm:text-[20px] uppercase tracking-[0.3em] leading-[1.35] text-[#f1e2cf]">
            A
            <br />
            JOURNEY
            <br />
            THROUGH
            <br />
            TIME
          </h2>
          <ul className="mt-5 space-y-1.5 font-mono-tech text-[9px] uppercase tracking-[0.34em] text-[#f1e2cf]/50">
            <li>IDEAS</li>
            <li>EXPERIENCES</li>
            <li>PEOPLE</li>
            <li>PROJECTS</li>
            <li>ME</li>
          </ul>
        </div>

        {/* Top-right studio cue */}
        <div className="pointer-events-none select-none absolute right-6 sm:right-10 top-7 sm:top-10 z-30 text-right font-mono-tech text-[9px] uppercase tracking-[0.34em] text-[#ff9a3c] leading-[1.9]">
          MOVE
          <br />
          TO TRAVEL
          <br />
          THROUGH TIME
          <span className="block ml-auto mt-1.5 w-6 h-px bg-[#ff9a3c]/60" />
        </div>

        {/* Bottom-left & bottom-right tiny studio notes */}
        <div className="pointer-events-none hidden sm:block absolute left-8 bottom-6 z-30 font-mono-tech text-[8.5px] uppercase tracking-[0.32em] text-[#f1e2cf]/45 leading-[1.9]">
          SAME CURIOSITY
          <br />A BRIGHTER TOMORROW
        </div>
        <div className="pointer-events-none hidden sm:block absolute right-8 bottom-6 z-30 text-right font-mono-tech text-[8.5px] uppercase tracking-[0.32em] text-[#f1e2cf]/45 leading-[1.9]">
          STILL BUILDING
          <br />
          WHAT&apos;S NEXT
        </div>

        {/* Amber-Gold Timeline Curve, Clock Dial, Pendulum & Sweeping Ember Flare */}
        <svg
          viewBox="0 0 1280 720"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <defs>
            <linearGradient id="goldRailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,195,107,0.22)" />
              <stop offset="55%" stopColor="rgba(255,154,60,0.85)" />
              <stop offset="100%" stopColor="#ffc36b" />
            </linearGradient>
            <linearGradient
              id="emberStreakGrad"
              x1={targetNode.x}
              y1={targetNode.y}
              x2="588"
              y2="680"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="rgba(255,90,31,0.52)" />
              <stop offset="55%" stopColor="rgba(255,154,60,0.16)" />
              <stop offset="100%" stopColor="rgba(255,154,60,0.0)" />
            </linearGradient>
            <radialGradient id="emberFlare">
              <stop offset="0%" stopColor="#fff4e4" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#ff9a3c" stopOpacity="0.72" />
              <stop offset="65%" stopColor="#ff5a1f" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Large Clock/Film Dial Tick-Mark Arc at top center-right */}
          <circle
            cx={dialCx}
            cy={dialCy}
            r={dialR}
            fill="none"
            stroke="rgba(255,195,107,0.22)"
            strokeWidth="1"
          />
          {ticks.map((tk, idx) => (
            <line
              key={idx}
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke={tk.major ? 'rgba(255,195,107,0.52)' : 'rgba(255,195,107,0.2)'}
              strokeWidth={tk.major ? 1.4 : 0.9}
            />
          ))}

          {/* Thin gold ticked timeline arc descending top-left -> center-right */}
          <path
            d="M 200 72 Q 560 278 1090 276"
            fill="none"
            stroke="url(#goldRailGrad)"
            strokeWidth="2"
          />
          <path
            d="M 200 72 Q 560 278 1090 276"
            fill="none"
            stroke="rgba(255,243,224,0.35)"
            strokeWidth="1"
            strokeDasharray="2 18"
          />

          {/* Pendulum hand swinging smoothly from white pivot dot to active node */}
          <circle cx={DIAL_PIVOT.x} cy={DIAL_PIVOT.y} r="4.2" fill="#ffffff" />
          <circle
            cx={DIAL_PIVOT.x}
            cy={DIAL_PIVOT.y}
            r="12"
            fill="none"
            stroke="rgba(255,195,107,0.45)"
            strokeWidth="1"
          />
          <line
            x1={DIAL_PIVOT.x}
            y1={DIAL_PIVOT.y}
            x2={targetNode.x}
            y2={targetNode.y}
            stroke="rgba(255,244,228,0.85)"
            strokeWidth="1.25"
            className="transition-all duration-500 ease-out"
          />

          {/* Streaking ember beam down toward floor under silhouette */}
          <polygon
            points={`${targetNode.x - 10},${targetNode.y} ${targetNode.x + 10},${targetNode.y} 650,680 510,680`}
            fill="url(#emberStreakGrad)"
            className="transition-all duration-500 ease-out"
          />

          {/* Active node radial orange ember flare */}
          <circle
            cx={targetNode.x}
            cy={targetNode.y}
            r="64"
            fill="url(#emberFlare)"
            className="transition-all duration-500 ease-out"
          />
        </svg>

        {/* Interactive Year Nodes & Numerals above curve */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {JOURNEY_CARDS.map((card, i) => {
            const pt = SVG_NODES[i];
            const active = activeIdx === i;
            return (
              <button
                key={card.year}
                type="button"
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
                style={{
                  left: `${(pt.x / 1280) * 100}%`,
                  top: `${(pt.y / 720) * 100}%`,
                  transform: 'translate(-50%, -100%)',
                }}
                className="pointer-events-auto absolute pb-3 px-2 cursor-pointer group focus:outline-none"
              >
                <span
                  style={{
                    fontSize: active ? 'clamp(22px, 2.5vw, 34px)' : 'clamp(16px, 1.6vw, 22px)',
                    textShadow: active
                      ? '0 0 18px rgba(255,90,31,0.75), 0 0 36px rgba(255,154,60,0.45)'
                      : '0 0 8px rgba(255,154,60,0.28)',
                  }}
                  className={`block font-barlow font-semibold leading-none transition-all duration-300 ${
                    active ? 'text-white' : 'text-[#f1e2cf]/80 group-hover:text-[#ffc36b]'
                  }`}
                >
                  {card.year}
                </span>
                <span
                  className={`mx-auto mt-1.5 block rounded-full transition-all duration-300 ${
                    active
                      ? 'w-3 h-3 bg-white shadow-[0_0_16px_#ff5a1f]'
                      : 'w-2 h-2 bg-[#ffc36b]/85 group-hover:bg-white'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* 6 Overlapping Fan Cards along the descending curve (desktop: perspective fan; small screens: clean row) */}
        <div
          style={{ perspective: '1400px' }}
          className="hidden sm:block absolute inset-0 z-20 pointer-events-none"
        >
          {JOURNEY_CARDS.map((card, idx) => {
            const active = activeIdx === idx;
            return (
              <button
                key={card.year}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                style={{
                  left: `${card.leftPct}%`,
                  top: `${card.topPct}%`,
                  width: `${card.wPct}%`,
                  zIndex: active ? 28 : card.z,
                  transform: `translate(-50%, -18%) rotateY(-14deg) translateY(${active ? -12 : 0}px) scale(${active ? 1.06 : 1})`,
                  borderColor: active ? '#ff9a3c' : 'rgba(255,195,107,0.22)',
                  boxShadow: active
                    ? '0 22px 46px -12px rgba(0,0,0,0.92), 0 0 28px rgba(255,154,60,0.38)'
                    : '0 16px 36px -14px rgba(0,0,0,0.88)',
                }}
                className="pointer-events-auto absolute text-left rounded-lg border bg-[#120d0a]/92 p-1.5 transition-all duration-500 ease-out cursor-pointer focus:outline-none"
              >
                <div
                  className={`w-full aspect-[4/3] rounded overflow-hidden ${
                    card.isWarmBack
                      ? 'bg-gradient-to-b from-[#ff5a1f]/45 via-[#783c0a]/45 to-[#0d0805]'
                      : 'bg-black'
                  }`}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}assets/${card.img}`}
                    alt={`${card.year} — ${card.key}`}
                    loading="lazy"
                    style={{
                      filter: card.isWarmBack
                        ? 'drop-shadow(0 0 12px rgba(255,154,60,0.65))'
                        : active
                          ? 'grayscale(45%) sepia(55%) contrast(1.08)'
                          : 'grayscale(85%) sepia(42%) brightness(0.75)',
                    }}
                    className={`w-full h-full ${card.isWarmBack ? 'object-contain pt-1' : 'object-cover'}`}
                  />
                </div>
                <div className="pt-2 px-1 pb-1">
                  <div className="font-barlow font-bold text-[15px] leading-none text-white">
                    {card.year}
                  </div>
                  <div className="mt-1 font-mono-tech text-[7.5px] uppercase tracking-[0.2em] text-[#ffc36b] truncate">
                    {card.key}
                  </div>
                  <div className="mt-1 space-y-0.5 font-mono-tech text-[7px] uppercase tracking-[0.12em] text-[#f1e2cf]/65 leading-tight">
                    {card.lines.map((line) => (
                      <div key={line} className="truncate">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile fallback card view */}
        <div className="sm:hidden relative z-30 mt-52 px-5 flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {JOURNEY_CARDS.map((card, idx) => (
            <button
              key={card.year}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`shrink-0 w-44 rounded-lg border p-2 text-left bg-[#120d0a]/95 ${
                activeIdx === idx ? 'border-[#ff9a3c]' : 'border-white/15'
              }`}
            >
              <img
                src={`${import.meta.env.BASE_URL}assets/${card.img}`}
                alt={card.year}
                className="w-full h-24 object-cover rounded sepia"
              />
              <div className="mt-2 font-barlow font-bold text-sm text-white">{card.year}</div>
              <div className="font-mono-tech text-[8px] tracking-[0.18em] text-[#ffc36b]">{card.key}</div>
            </button>
          ))}
        </div>

        {/* Floor 4 Concentric Amber Ellipse Rings + Warm Reflection + back-view-amber.png LEFT-CENTER in front */}
        <div className="pointer-events-none absolute left-[18%] sm:left-[24%] w-[36%] sm:w-[24%] bottom-[3%] h-[42%] z-30 flex items-end justify-center">
          {/* Warm amber floor pool */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 w-[150%] h-24 rounded-full blur-xl opacity-55"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,154,60,0.45), rgba(255,90,31,0.12) 60%, transparent 78%)',
            }}
          />
          {/* 4 Concentric Glowing 1px Amber Ellipse Rings */}
          {[
            { w: '72%', h: '28px', op: 0.85, delay: '0s' },
            { w: '104%', h: '38px', op: 0.6, delay: '0.5s' },
            { w: '138%', h: '48px', op: 0.36, delay: '1.0s' },
            { w: '175%', h: '58px', op: 0.18, delay: '1.5s' },
          ].map((ring, idx) => (
            <div
              key={idx}
              aria-hidden="true"
              style={{
                width: ring.w,
                height: ring.h,
                opacity: ring.op,
                bottom: `${8 - idx * 2}px`,
                borderColor: '#ff9a3c',
                boxShadow: '0 0 12px rgba(255,154,60,0.35)',
                animation: `pulse 3.6s ease-in-out ${ring.delay} infinite`,
              }}
              className="absolute rounded-full border"
            />
          ))}

          {/* Amber-rimmed Back-View Silhouette standing cleanly in front of lower left */}
          <img
            src={`${import.meta.env.BASE_URL}assets/back-view-amber.png`}
            alt=""
            className="relative z-10 h-[86%] mb-2 object-contain"
            style={{
              filter: 'drop-shadow(0 0 22px rgba(255,154,60,0.45))',
            }}
          />
        </div>
      </div>

      {/* WHAT I BUILD · 01-05 Capabilities List */}
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-20 sm:pt-24 space-y-8">
        <div className="cinema-reveal flex flex-col items-start md:items-end text-left md:text-right space-y-2">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D2E]">
            CAPABILITIES · SYSTEMS ARCHITECTURE
          </div>
          <div className="overflow-hidden">
            <h3 className="split-heading text-[clamp(2.4rem,6vw,5rem)] font-black uppercase tracking-[-0.04em] leading-[0.9]">
              <ChromeText text="WHAT I BUILD" />
            </h3>
          </div>
        </div>

        <div className="cap-list border-t border-white/[0.1] divide-y divide-white/[0.08]">
          {CAPABILITIES.map((cap) => {
            const isOpen = activeCap === cap.num;
            return (
              <div
                key={cap.num}
                onMouseEnter={() => setActiveCap(cap.num)}
                onClick={() => setActiveCap(isOpen ? null : cap.num)}
                className="cap-row group py-5 sm:py-6 cursor-pointer transition-colors hover:bg-white/[0.02] px-2 sm:px-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-5 sm:gap-10 min-w-0">
                    <span className="font-mono-tech text-xs text-[#FF4D2E] tracking-[0.16em] shrink-0">
                      {cap.num}
                    </span>
                    <h4 className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-white group-hover:text-white transition-colors truncate">
                      {cap.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:text-[#FF4D2E] transition-all" />
                    <span
                      className={`w-2.5 h-2.5 rounded-full transition-transform duration-300 ${
                        isOpen
                          ? 'bg-[#FF4D2E] scale-125 shadow-[0_0_12px_#FF4D2E]'
                          : 'bg-[#FF4D2E]/80 group-hover:scale-125'
                      }`}
                    />
                  </div>
                </div>

                {isOpen && (
                  <p className="mt-3 pl-9 sm:pl-16 pr-6 text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
                    {cap.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
