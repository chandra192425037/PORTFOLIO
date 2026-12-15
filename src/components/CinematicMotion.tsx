import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Custom Physics-Damped Desktop Cursor (morphs to action pill over [data-cursor] targets).
 */
export function BespokeCursor() {
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.45 });
  const y = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const marked = target?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(marked ? marked.getAttribute('data-cursor') : null);
    };

    const onLeave = () => setVisible(false);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY]);

  if (!visible) return null;

  return (
    <motion.div
      style={{ x, y }}
      className="fixed top-0 left-0 z-[90] pointer-events-none hidden lg:flex -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        animate={{
          width: label ? 'auto' : 9,
          height: label ? 32 : 9,
          paddingLeft: label ? 14 : 0,
          paddingRight: label ? 14 : 0,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        style={
          label
            ? {
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }
            : { backgroundColor: 'var(--ink)' }
        }
        className={`rounded-full flex items-center justify-center whitespace-nowrap ${
          label
            ? 'font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xl'
            : 'mix-blend-difference'
        }`}
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

/**
 * Clipped Baseline Reveal for Hero Heading & Intro Lines (Immediate entrance, zero blocking curtain).
 */
export function SplitMaskLine({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        initial={{ y: '105%', opacity: 0.2 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Decrypted / Optical Telemetry Text (inspired by DavidHDev/react-bits DecryptedText).
 */
export function DecryptedText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  const scramble = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 1;
      setDisplay(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < step) return text[idx];
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join(''),
      );
      if (step >= text.length && timerRef.current) {
        window.clearInterval(timerRef.current);
        setDisplay(text);
      }
    }, 24);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  return (
    <span onMouseEnter={scramble} className={className}>
      {display}
    </span>
  );
}

/**
 * Specular Spotlight Card Frame (inspired by react-bits SpotlightCard + open-higgsfield top glint).
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden border border-white/[0.09] bg-[var(--surface)] transition-colors duration-300 hover:border-[color:var(--accent)]/45 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, var(--accent-glow), transparent 68%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Infinite Kinetic Marquee Strip (adapted from magicuidesign/magicui Marquee).
 */
export function CinemaMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/[0.08] bg-[var(--surface)]/75 py-3.5 select-none">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 z-10 bg-gradient-to-r from-[var(--bg)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 z-10 bg-gradient-to-l from-[var(--bg)] to-transparent" />
      <div className="cinema-marquee-track flex w-max items-center gap-8 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">
        {repeated.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
            <span className="hover:text-[var(--ink)] transition-colors">{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] opacity-75" />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Scroll-Linked Cinema Timecode & Reel Chapter Indicator.
 */
export function CinemaTimecode() {
  const [frame, setFrame] = useState('00:00:00:00');
  const [chapter, setChapter] = useState('01 · REEL INTRO');

  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      const totalFrames = Math.round(ratio * 1440);
      const secs = Math.floor(totalFrames / 24);
      const ff = totalFrames % 24;
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      setFrame(
        `00:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`,
      );
      if (ratio < 0.22) setChapter('01 · OPENING');
      else if (ratio < 0.44) setChapter('02 · DISCIPLINES');
      else if (ratio < 0.78) setChapter('03 · FEATURE REEL');
      else setChapter('04 · CREDITS');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="hidden md:flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] tabular-nums">
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
      <span className="text-[var(--ink)]/85">{chapter}</span>
      <span className="text-white/25">|</span>
      <span>TC {frame}</span>
    </div>
  );
}

/**
 * Liquid Cloud Flow Projection Overlay:
 * Projects any clicked project case study smoothly out of vapor mist from click coordinates.
 */
export function LiquidCloudProjection({
  open,
  origin,
  onClose,
  children,
}: {
  open: boolean;
  origin: { x: number; y: number } | null;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ox = origin ? `${origin.x}px` : '50%';
  const oy = origin ? `${origin.y}px` : '50%';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
        >
          <svg className="hidden" aria-hidden="true">
            <defs>
              <filter id="liquid-vapor-morph">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.015 0.025"
                  numOctaves="3"
                  seed="7"
                  result="noise"
                >
                  <animate
                    attributeName="baseFrequency"
                    values="0.02 0.03;0.008 0.014;0.02 0.03"
                    dur="14s"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="48"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
          </svg>

          <motion.div
            initial={{ clipPath: `circle(2% at ${ox} ${oy})`, backdropFilter: 'blur(0px)' }}
            animate={{ clipPath: `circle(150% at ${ox} ${oy})`, backdropFilter: 'blur(18px)' }}
            exit={{ clipPath: `circle(0% at ${ox} ${oy})`, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 bg-[#070709]/85"
          />

          <motion.div
            initial={{ scale: 0.15, opacity: 0.9 }}
            animate={{ scale: 2.2, opacity: 0.3 }}
            exit={{ scale: 0.1, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: ox,
              top: oy,
              filter: 'url(#liquid-vapor-morph)',
              background:
                'radial-gradient(circle, var(--accent-glow) 0%, rgba(242,239,233,0.14) 38%, transparent 78%)',
            }}
            className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full"
          />

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.78,
              y: 36,
              filter: 'blur(16px)',
              clipPath: 'ellipse(38% 32% at 50% 50%)',
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              filter: 'blur(0px)',
              clipPath: 'ellipse(140% 140% at 50% 50%)',
            }}
            exit={{
              opacity: 0,
              scale: 0.86,
              y: 20,
              filter: 'blur(14px)',
              clipPath: 'ellipse(35% 28% at 50% 50%)',
            }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: '0 32px 90px -15px var(--accent-glow)' }}
            className="relative z-10 w-full max-w-3xl max-h-[88vh] rounded-[24px] bg-[var(--surface)]/95 border border-white/15 flex flex-col overflow-hidden"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Weighted Magnetic Studio Action Pill Button.
 */
export function StudioButton({
  children,
  href,
  onClick,
  variant = 'outline',
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'outline' | 'solid';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [delta, setDelta] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setDelta({
      x: (e.clientX - (r.left + r.width / 2)) * 0.18,
      y: (e.clientY - (r.top + r.height / 2)) * 0.18,
    });
  };

  const inner = (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setDelta({ x: 0, y: 0 })}
      style={{ transform: `translate3d(${delta.x}px, ${delta.y}px, 0)` }}
      className={`group relative overflow-hidden inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.14em] transition-transform duration-300 ease-out cursor-pointer ${
        variant === 'solid'
          ? 'bg-[var(--ink)] text-[var(--bg)]'
          : 'border border-white/20 text-[var(--ink)] bg-transparent'
      }`}
    >
      <span
        className={`absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          variant === 'solid' ? 'bg-[var(--accent)]' : 'bg-[var(--ink)]'
        }`}
      />
      <span
        className={`relative z-10 inline-flex items-center gap-2.5 transition-colors duration-300 ${
          variant === 'solid' ? 'group-hover:text-[var(--accent-ink)]' : 'group-hover:text-[var(--bg)]'
        }`}
      >
        {children}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick}>
      {inner}
    </button>
  );
}
