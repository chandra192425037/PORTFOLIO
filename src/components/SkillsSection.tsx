import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SKILL_ROWS = [
  ['Python', 'PyTorch', 'TensorFlow', 'OpenCV', 'YOLO', 'scikit-learn'],
  ['FastAPI', 'Flask', 'LangChain', 'RAG', 'Transformers', 'HuggingFace'],
  ['React', 'TypeScript', 'Three.js', 'GLSL', 'Docker', 'GSAP'],
  ['SQLite', 'NumPy', 'SciPy', 'Pandas', 'PyCryptodome', 'Tailwind'],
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
 * 4) SKILLS WORD CLOUD + "WHAT WE CAN DO" 01-05 ROWS
 */
export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredWord, setHoveredWord] = useState<{ r: number; c: number } | null>(null);
  const [activeRow, setActiveRow] = useState<string | null>('01');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.utils.toArray<HTMLElement>('.skill-parallax-row').forEach((row, idx) => {
        gsap.to(row, {
          x: idx % 2 === 0 ? 36 : -36,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      });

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

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-10 px-6 sm:px-10 py-24 max-w-[1380px] mx-auto border-t border-white/[0.08] space-y-20"
    >
      {/* Top: Scattered word-cloud drifting with scroll parallax */}
      <div className="space-y-6 overflow-hidden py-4">
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E]">
          03 · TECHNICAL ARSENAL
        </div>

        <div className="space-y-6 sm:space-y-8 select-none">
          {SKILL_ROWS.map((row, rIdx) => (
            <div
              key={rIdx}
              className={`skill-parallax-row flex flex-wrap items-center gap-x-8 sm:gap-x-14 gap-y-3 ${
                rIdx % 2 === 1 ? 'sm:pl-16' : ''
              }`}
            >
              {row.map((word, cIdx) => {
                const isSelf = hoveredWord?.r === rIdx && hoveredWord?.c === cIdx;
                const isNeighbor =
                  hoveredWord &&
                  Math.abs(hoveredWord.r - rIdx) <= 1 &&
                  Math.abs(hoveredWord.c - cIdx) <= 1 &&
                  !isSelf;

                return (
                  <span
                    key={word}
                    onMouseEnter={() => setHoveredWord({ r: rIdx, c: cIdx })}
                    onMouseLeave={() => setHoveredWord(null)}
                    className={`font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] transition-all duration-300 cursor-default ${
                      isSelf
                        ? 'text-[#FF4D2E] scale-110 drop-shadow-[0_0_12px_rgba(255,77,46,0.75)]'
                        : isNeighbor
                          ? 'text-white'
                          : 'text-zinc-600 hover:text-zinc-300'
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Below: Right-aligned chrome heading "WHAT WE CAN DO" + 01-05 thin-line rows */}
      <div className="space-y-10">
        <div className="flex flex-col items-end text-right">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E] mb-2">
            04 · CAPABILITIES
          </div>
          <h2 className="chrome-text text-[clamp(2.4rem,6.5vw,5.4rem)] font-black uppercase tracking-[-0.04em] leading-[0.92]">
            WHAT WE CAN DO
          </h2>
        </div>

        <div className="cap-list border-t border-white/[0.1]">
          {CAPABILITIES.map((cap) => {
            const open = activeRow === cap.num;
            return (
              <div
                key={cap.num}
                onMouseEnter={() => setActiveRow(cap.num)}
                onClick={() => setActiveRow(open ? null : cap.num)}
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

                  {/* Far-right red dot marker */}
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
