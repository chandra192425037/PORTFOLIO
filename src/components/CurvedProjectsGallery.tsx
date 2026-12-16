import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  MoveHorizontal,
  X,
} from 'lucide-react';
import { ChromeText } from './ChromeText';
import type { EngineeringProject } from '../data/projects';

const CATEGORIES = [
  'All',
  'Deep Learning',
  'Computer Vision',
  'Cloud & Security',
  'Systems & Simulation',
];

function SplitSerifTitle({ title }: { title: string }) {
  const parts = title.trim().split(/\s+/);
  if (parts.length < 2) return <span>{title}</span>;
  const first = parts.slice(0, -1).join(' ');
  const last = parts[parts.length - 1];
  return (
    <>
      <span>{first} </span>
      <span className="font-editorial italic font-normal text-[#FF4D2E]">{last}</span>
    </>
  );
}

function normalizeDeg(deg: number): number {
  let d = ((deg % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

/**
 * Stage 5 E) Curved 3D Projects Gallery:
 * - Zero mirrored text: backface-visibility hidden + cards outside front arc [-82°, +82°] smoothly hidden
 * - Compact ~55% card width (w-[190px]) fitting cleanly inside stage
 * - Larger back-view silhouette (~34% of stage height) on glowing ring floor
 * - Slow auto-rotation pausing on hover or drag
 */
export function CurvedProjectsGallery({
  projects,
}: {
  projects: EngineeringProject[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [rotDeg, setRotDeg] = useState<number>(0);
  const [selected, setSelected] = useState<EngineeringProject | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);

  const dragRef = useRef<{ active: boolean; startX: number; startRot: number; moved: boolean }>({
    active: false,
    startX: 0,
    startRot: 0,
    moved: false,
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === activeCategory),
    [projects, activeCategory],
  );

  useEffect(() => {
    setRotDeg(0);
  }, [activeCategory]);

  // Slow continuous auto-rotation (pauses on hover, drag, modal open, or reduced-motion)
  useEffect(() => {
    if (isMobile || paused || selected) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const tick = () => {
      if (!dragRef.current.active) {
        setRotDeg((r) => r + 0.08);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isMobile, paused, selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected) return;
      if (e.key === 'Escape') setSelected(null);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const cur = filtered.findIndex((p) => p.id === selected.id);
        if (cur >= 0) {
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          setSelected(filtered[(cur + dir + filtered.length) % filtered.length]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, filtered]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotDeg,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    setRotDeg(dragRef.current.startRot + dx * 0.24);
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const stepWall = (dir: number) => {
    const step = 360 / Math.max(4, Math.ceil(filtered.length / 2));
    setRotDeg((r) => r + dir * step);
  };

  const openCard = (proj: EngineeringProject) => {
    if (dragRef.current.moved) return;
    setSelected(proj);
  };

  const topTier = filtered.filter((_, idx) => idx % 2 === 0);
  const bottomTier = filtered.filter((_, idx) => idx % 2 === 1);
  const cols = Math.max(topTier.length, 4);
  const angleStep = 360 / cols;
  const radius = cols <= 4 ? 440 : cols <= 6 ? 540 : 620;

  const renderTierCard = (proj: EngineeringProject, theta: number, yOffset: number) => {
    const worldAngle = normalizeDeg(theta + rotDeg);
    const absAngle = Math.abs(worldAngle);
    // Prevent mirrored back-side cards: fade out cleanly past 80°
    if (absAngle > 84) return null;
    const edgeFade = absAngle > 64 ? Math.max(0, 1 - (absAngle - 64) / 20) : 1;

    return (
      <div
        key={proj.id}
        onClick={() => openCard(proj)}
        data-cursor="OPEN ↗"
        style={{
          transform: `rotateY(${theta}deg) translateZ(${radius}px) translateY(${yOffset}px)`,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          opacity: edgeFade,
        }}
        className="group absolute w-[195px] rounded-xl border border-white/[0.14] bg-[#0b0c10]/90 backdrop-blur-xl overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.8)] hover:border-[#FF4D2E] hover:shadow-[0_0_28px_rgba(255,77,46,0.5)] transition-colors duration-300 cursor-pointer"
      >
        <div className="aspect-[16/10] bg-black overflow-hidden relative">
          <img
            src={`${import.meta.env.BASE_URL}assets/projects/${proj.id}.png`}
            alt={proj.title}
            loading="lazy"
            draggable={false}
            className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-transparent to-transparent" />
        </div>
        <div className="p-3 space-y-1">
          <div className="flex items-center justify-between font-mono-tech text-[8px] uppercase tracking-[0.14em] text-[#FF4D2E]">
            <span className="truncate">{proj.category}</span>
            <ArrowUpRight className="w-3 h-3 shrink-0 text-zinc-400 group-hover:text-[#FF4D2E]" />
          </div>
          <h3 className="text-sm font-bold text-white leading-tight truncate">
            <SplitSerifTitle title={proj.title} />
          </h3>
          <p className="text-[10px] text-zinc-400 line-clamp-2 leading-snug">{proj.tagline}</p>
        </div>
      </div>
    );
  };

  return (
    <section
      id="projects"
      className="relative z-10 px-6 sm:px-10 py-24 sm:py-32 max-w-[1440px] mx-auto overflow-hidden"
    >
      <div className="cinema-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="space-y-2">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D2E]">
            05 · SELECTED WORK
          </div>
          <div className="overflow-hidden">
            <h2 className="split-heading text-[clamp(2.5rem,6.5vw,5.4rem)] font-black tracking-[-0.04em] leading-[0.92]">
              <ChromeText text="Featured Engineering" />
            </h2>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-500 mr-2">
            <MoveHorizontal className="w-3.5 h-3.5 text-[#FF4D2E]" /> Drag or Rotate Wall
          </span>
          <button
            type="button"
            onClick={() => stepWall(1)}
            aria-label="Rotate cylinder left"
            className="w-10 h-10 rounded-full border border-white/[0.14] flex items-center justify-center text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepWall(-1)}
            aria-label="Rotate cylinder right"
            className="w-10 h-10 rounded-full border border-white/[0.14] flex items-center justify-center text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center gap-3 mb-10">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                active
                  ? 'bg-[#FF4D2E] text-black border-[#FF4D2E] font-bold'
                  : 'bg-white/[0.03] text-zinc-400 border-white/[0.12] hover:border-white/30 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {isMobile ? (
        <div className="flex gap-5 overflow-x-auto pb-4 no-scrollbar">
          {filtered.map((proj) => (
            <article
              key={proj.id}
              onClick={() => setSelected(proj)}
              className="shrink-0 w-[82vw] rounded-2xl border border-white/[0.12] bg-white/[0.03] backdrop-blur-xl overflow-hidden"
            >
              <div className="aspect-[16/10] bg-black overflow-hidden">
                <img
                  src={`${import.meta.env.BASE_URL}assets/projects/${proj.id}.png`}
                  alt={proj.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FF4D2E]">
                  {proj.category}
                </div>
                <h3 className="text-xl font-bold text-white">
                  <SplitSerifTitle title={proj.title} />
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2">{proj.story}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => {
            setPaused(false);
            onPointerUp();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="relative h-[640px] rounded-3xl border border-white/[0.08] bg-[#060608] overflow-hidden cursor-grab active:cursor-grabbing select-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(255,77,46,0.18) 0%, rgba(15,10,12,0.4) 45%, #050505 80%)',
            }}
          />

          <div
            style={{ perspective: '1250px' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div
              style={{
                transformStyle: 'preserve-3d',
                transform: `translateZ(-210px) rotateX(-3deg) rotateY(${rotDeg}deg)`,
              }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {topTier.map((proj, idx) => renderTierCard(proj, idx * angleStep, -125))}
              {bottomTier.map((proj, idx) =>
                renderTierCard(proj, idx * angleStep + angleStep * 0.5, 65),
              )}
            </div>
          </div>

          {/* Larger Back-View Silhouette (~28% of 640px container) on Glowing Ring Stage */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-60 flex items-end justify-center">
            <div
              aria-hidden="true"
              className="absolute bottom-3 w-[520px] h-24 rounded-full border border-white/35 shadow-[0_0_60px_rgba(255,77,46,0.35)]"
              style={{ transform: 'rotateX(74deg)' }}
            />
            <div
              aria-hidden="true"
              className="absolute bottom-5 w-[350px] h-16 rounded-full border border-[#FF4D2E]/75"
              style={{ transform: 'rotateX(74deg)' }}
            />
            <img
              src={`${import.meta.env.BASE_URL}assets/back-view.png`}
              alt=""
              className="relative z-10 h-52 object-contain drop-shadow-[0_0_24px_rgba(255,77,46,0.45)]"
            />
          </div>
        </div>
      )}

      {/* Full-Screen Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl max-h-[90vh] rounded-3xl border border-white/[0.14] bg-[#0a0a0d] overflow-hidden shadow-[0_32px_90px_rgba(255,77,46,0.22)] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  <span className="text-[#FF4D2E]">{selected.category}</span> ·{' '}
                  {selected.highlight}
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close project detail"
                  className="p-2 rounded-lg border border-white/[0.14] text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 bg-black flex items-center justify-center p-6 border-b lg:border-b-0 lg:border-r border-white/[0.08]">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/projects/${selected.id}.png`}
                    alt={selected.title}
                    className="w-full rounded-2xl border border-white/[0.08] object-cover shadow-2xl"
                  />
                </div>

                <div className="lg:col-span-6 p-6 sm:p-8 space-y-5">
                  <div>
                    <h3 className="text-3xl font-extrabold tracking-tight text-white">
                      <SplitSerifTitle title={selected.title} />
                    </h3>
                    <p className="font-mono-tech text-xs text-[#FF4D2E] mt-1">
                      {selected.tagline}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                    {selected.story}
                  </p>

                  <div className="rounded-xl bg-black/60 border border-white/[0.08] p-4 font-mono-tech text-xs text-zinc-200 leading-relaxed">
                    {selected.pipeline}
                  </div>

                  <ul className="space-y-2">
                    {selected.whatIDid.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#FF4D2E] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {selected.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] font-mono-tech text-[11px] text-white"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
                    {selected.liveUrl && (
                      <a
                        href={selected.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF4D2E] text-black font-mono-tech text-xs font-bold uppercase tracking-[0.12em] hover:bg-white transition-colors"
                      >
                        Open Live App <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <a
                      href={selected.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/[0.18] font-mono-tech text-xs uppercase tracking-[0.12em] text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" /> View Code
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
