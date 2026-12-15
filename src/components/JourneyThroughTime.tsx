import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const TIMELINE = [
  {
    year: '2024',
    title: 'Models & Vision Pipelines',
    line: 'Built monsoon road-hazard detectors, zero-leak retail forecasters, and fact-checked NLP extractors.',
    tilt: -10,
  },
  {
    year: '2025',
    title: 'Cloud, Security & 3D',
    line: 'Engineered multi-region failover, RSA-2048 encrypted voting, extension scanners, and Three.js spatial views.',
    tilt: 0,
  },
  {
    year: '2026',
    title: 'Agentic & Cinematic Systems',
    line: 'Shipping AST prompt-taint compilers, INT8 edge profilers, and full-stack AI products.',
    tilt: 10,
  },
];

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
 * Stage 5 D) A JOURNEY THROUGH TIME (2024–2026) + "WHAT I BUILD" (01–05 rows)
 * - Person & glowing concentric floor rings placed BELOW the cards (never hidden)
 * - Beam auto-advances every 3s when idle and sweeps smoothly on hover/click
 */
export function JourneyThroughTime() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(2); // 2026
  const [hovering, setHovering] = useState(false);
  const [activeCap, setActiveCap] = useState<string | null>('01');

  // Auto-advance beam every 3s when idle
  useEffect(() => {
    if (hovering) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % TIMELINE.length);
    }, 3000);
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

  const nodes = [
    { x: 240, y: 142 },
    { x: 600, y: 174 },
    { x: 960, y: 142 },
  ];
  const targetNode = nodes[activeIdx] ?? nodes[2];

  return (
    <section
      ref={sectionRef}
      className="relative z-10 px-6 sm:px-10 py-24 sm:py-32 max-w-[1380px] mx-auto space-y-24 overflow-hidden"
    >
      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className="space-y-8"
      >
        <div className="cinema-reveal flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D2E]">
              04 · CHRONOLOGY (2024 — 2026)
            </div>
            <div className="overflow-hidden">
              <h2 className="split-heading chrome-text text-[clamp(2.2rem,5.5vw,4.8rem)] font-black uppercase tracking-[-0.04em] leading-[0.94]">
                A JOURNEY THROUGH TIME
              </h2>
            </div>
          </div>

          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            AUTO-SWEEP · HOVER ANY YEAR TO LOCK
          </span>
        </div>

        {/* Curved Arc + Sweeping Red Light-Head */}
        <svg
          viewBox="0 0 1200 220"
          className="w-full h-36 sm:h-44 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="journeyArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,77,46,0.25)" />
              <stop offset="50%" stopColor="rgba(255,77,46,0.85)" />
              <stop offset="100%" stopColor="#FF4D2E" />
            </linearGradient>
            <linearGradient
              id="beamGrad"
              x1="600"
              y1="0"
              x2={targetNode.x}
              y2={targetNode.y}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="rgba(255,77,46,0.0)" />
              <stop offset="100%" stopColor="rgba(255,77,46,0.65)" />
            </linearGradient>
          </defs>

          <circle
            cx="600"
            cy="-140"
            r="240"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray="3 12"
          />

          <polygon
            points={`600,-20 ${targetNode.x - 42},${targetNode.y} ${targetNode.x + 42},${targetNode.y}`}
            fill="url(#beamGrad)"
            className="transition-all duration-500 ease-out"
          />
          <line
            x1="600"
            y1="-20"
            x2={targetNode.x}
            y2={targetNode.y}
            stroke="#FF4D2E"
            strokeWidth="2"
            className="transition-all duration-500 ease-out"
          />

          <path
            d="M 100 112 Q 600 232 1100 112"
            fill="none"
            stroke="url(#journeyArcGrad)"
            strokeWidth="2.5"
          />

          {TIMELINE.map((item, i) => {
            const pt = nodes[i];
            const active = activeIdx === i;
            return (
              <g
                key={item.year}
                onClick={() => setActiveIdx(i)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 15 : 7}
                  fill={active ? 'rgba(255,77,46,0.28)' : 'transparent'}
                  className="transition-all duration-300"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 6 : 4}
                  fill={active ? '#FF4D2E' : '#ffffff'}
                  className="transition-all duration-300"
                />
                <text
                  x={pt.x}
                  y={pt.y - 24}
                  textAnchor="middle"
                  fill={active ? '#FF4D2E' : '#a1a1aa'}
                  fontSize={active ? '22' : '16'}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {item.year}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Perspective-Tilted Glass Cards (3 columns for 2024-2026) */}
        <div
          style={{ perspective: '1100px' }}
          className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible pb-4 no-scrollbar relative z-10"
        >
          {TIMELINE.map((item, idx) => {
            const active = activeIdx === idx;
            return (
              <button
                key={item.year}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                style={{
                  transform:
                    typeof window !== 'undefined' && window.innerWidth >= 768
                      ? `rotateY(${item.tilt}deg)`
                      : undefined,
                }}
                className={`shrink-0 w-72 md:w-auto text-left rounded-2xl p-6 backdrop-blur-xl border transition-all duration-300 ${
                  active
                    ? 'bg-[#120b0a]/90 border-[#FF4D2E] shadow-[0_0_34px_-10px_rgba(255,77,46,0.6)] -translate-y-1.5'
                    : 'bg-white/[0.03] border-white/[0.1] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between font-mono-tech text-xs mb-3">
                  <span className={active ? 'text-[#FF4D2E] font-bold' : 'text-zinc-400'}>
                    {item.year}
                  </span>
                  <ArrowUpRight
                    className={`w-3.5 h-3.5 ${
                      active ? 'text-[#FF4D2E]' : 'text-zinc-600'
                    }`}
                  />
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mt-2">
                  {item.line}
                </p>
              </button>
            );
          })}
        </div>

        {/* Person + Glowing Concentric Ring Floor cleanly BELOW the cards (never covered) */}
        <div className="relative h-56 flex items-end justify-center pt-4 pointer-events-none">
          <div
            aria-hidden="true"
            className="w-[520px] h-24 rounded-full border border-white/30 shadow-[0_0_60px_rgba(255,77,46,0.28)]"
            style={{ transform: 'rotateX(74deg)' }}
          />
          <div
            aria-hidden="true"
            className="absolute bottom-2 w-[360px] h-16 rounded-full border border-[#FF4D2E]/65"
            style={{ transform: 'rotateX(74deg)' }}
          />
          <img
            src={`${import.meta.env.BASE_URL}assets/back-view.png`}
            alt=""
            className="absolute bottom-3 h-48 object-contain opacity-95 drop-shadow-[0_0_24px_rgba(255,77,46,0.35)]"
          />
        </div>
      </div>

      {/* Capabilities 01-05 ("WHAT I BUILD") */}
      <div className="space-y-10">
        <div className="flex flex-col items-end text-right">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E] mb-2">
            CORE SYSTEMS
          </div>
          <div className="overflow-hidden">
            <h2 className="split-heading chrome-text text-[clamp(2.4rem,6.5vw,5.4rem)] font-black uppercase tracking-[-0.04em] leading-[0.92]">
              WHAT I BUILD
            </h2>
          </div>
        </div>

        <div className="cap-list border-t border-white/[0.1]">
          {CAPABILITIES.map((cap) => {
            const open = activeCap === cap.num;
            return (
              <div
                key={cap.num}
                onMouseEnter={() => setActiveCap(cap.num)}
                onClick={() => setActiveCap(open ? null : cap.num)}
                className="cap-row group border-b border-white/[0.1] py-6 sm:py-7 cursor-pointer transition-colors hover:bg-white/[0.015]"
              >
                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-baseline gap-5 sm:gap-10">
                    <span className="font-mono-tech text-xs text-zinc-500 group-hover:text-[#FF4D2E] transition-colors tabular-nums">
                      {cap.num}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-semibold tracking-tight text-white group-hover:translate-x-1.5 transition-transform duration-300">
                      {cap.title}
                    </h3>
                  </div>

                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-300 ${
                      open
                        ? 'bg-[#FF4D2E] scale-125 shadow-[0_0_16px_rgba(255,77,46,0.9)]'
                        : 'bg-[#FF4D2E]/65 group-hover:bg-[#FF4D2E] group-hover:scale-110'
                    }`}
                  />
                </div>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    open ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden pl-9 sm:pl-14 pr-8">
                    <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                      {cap.detail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
