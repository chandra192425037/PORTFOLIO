import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { StudioButton } from './CinematicMotion';

gsap.registerPlugin(ScrollTrigger);

const HERO_NAME = 'CHANDRA';
// Reveal order from center outward for 7 letters: N (3), A (2), D (4), H (1), R (5), C (0), A (6)
const REVEAL_ORDER = [3, 2, 4, 1, 5, 0, 6];

/**
 * Prompt 4: WALK INTRO HERO SCENE
 * - Pure black full-viewport stage with top warm orange glow + film grain + horizon floor line
 * - Giant condensed red "CHANDRA" (Anton, ~90vw) BEHIND walking person (z-10),
 *   center-out letter reveal at t=1.2s, distressed alpha grunge-mask.png + bottom edge fade
 * - Centered walking person IN FRONT of CHANDRA (z-20, 78vh, bottom 4vh):
 *   renders walk-loop.mp4 while walking, and once settled freezes smoothly onto
 *   opaque transparent-bg walk-cutout.png + 6s breathing so dark black suit cleanly
 *   occludes the bright crimson CHANDRA text behind him with zero box or red bleed!
 */
export function HeroSection({
  ready,
  replayKey,
}: {
  ready: boolean;
  replayKey: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const nameWrapRef = useRef<HTMLDivElement>(null);
  const walkStageRef = useRef<HTMLDivElement>(null);
  const walkScrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const welcomeRef = useRef<HTMLDivElement>(null);

  const [glitching, setGlitching] = useState(false);
  const [walkSettled, setWalkSettled] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = walkStageRef.current;
    const nameWrap = nameWrapRef.current;
    const welcome = welcomeRef.current;
    if (!stage || !nameWrap || !welcome) return;

    if (reduced) {
      setWalkSettled(true);
      gsap.set(stage, { opacity: 1, scale: 1 });
      gsap.set(welcome, { opacity: 1, y: 0 });
      gsap.set('.hero-chandra-char', { opacity: 1, scaleY: 1 });
      return;
    }

    setWalkSettled(false);
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }

    // 120ms RGB-split glitch pulse at arrival
    setGlitching(true);
    const glitchTimer = window.setTimeout(() => setGlitching(false), 140);

    const ctx = gsap.context(() => {
      // Walking figure fades 0.25 -> 1 and scales 0.92 -> 1.0 over 0.8s
      gsap.fromTo(
        stage,
        { opacity: 0.25, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' },
      );

      // Center-outward letter reveal for CHANDRA starting at t=1.2s (0.09s stagger)
      const chars = nameWrap.querySelectorAll<HTMLElement>('.hero-chandra-char');
      REVEAL_ORDER.forEach((charIdx, step) => {
        const el = chars[charIdx];
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0, scaleY: 1.08 },
          {
            opacity: 1,
            scaleY: 1,
            duration: 0.6,
            delay: 1.2 + step * 0.09,
            ease: 'power3.out',
          },
        );
      });

      // WELCOME TO MY WORLD fades in at t=1.6s
      gsap.fromTo(
        welcome,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.65, delay: 1.6, ease: 'power2.out' },
      );
    }, sectionRef);

    // Fallback settle if video doesn't autoplay/emit onEnded (e.g. headless mode)
    const settleTimer = window.setTimeout(() => setWalkSettled(true), 4900);

    return () => {
      window.clearTimeout(glitchTimer);
      window.clearTimeout(settleTimer);
      ctx.revert();
    };
  }, [ready, replayKey]);

  // Scroll behavior: figure scales 1 -> 1.15 while crimson name blurs & fades
  useEffect(() => {
    const section = sectionRef.current;
    const scrollFig = walkScrollRef.current;
    const nameWrap = nameWrapRef.current;
    if (!section || !scrollFig || !nameWrap) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollFig.style.transform = `scale(${(1 + p * 0.15).toFixed(4)})`;
          nameWrap.style.filter = `blur(${(p * 14).toFixed(1)}px)`;
          nameWrap.style.opacity = `${Math.max(0, 1 - p * 1.45).toFixed(3)}`;
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#000000] select-none"
    >
      {/* Top warm orange atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 45% at 50% -10%, rgba(255, 120, 40, 0.35), transparent 65%)',
        }}
      />

      {/* Film grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}assets/grain.png)` }}
      />

      {/* Faint horizon floor line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[4vh] h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent"
      />

      {/* 6 tiny white arrow bullets down each margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-between absolute left-6 top-28 bottom-24 z-30 text-[10px] text-white/55 font-mono-tech"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i}>▸</span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-between absolute right-6 top-28 bottom-24 z-30 text-[10px] text-white/55 font-mono-tech"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i}>◂</span>
        ))}
      </div>

      {/* Top Welcome Tag */}
      <div
        ref={welcomeRef}
        className="relative z-30 pt-24 sm:pt-28 text-center opacity-0"
      >
        <div className="inline-flex items-center gap-3 font-oswald font-semibold text-[14px] sm:text-[18px] uppercase tracking-[0.35em] text-white">
          <span className="text-white/75">•••</span>
          <span>WELCOME TO MY WORLD</span>
          <span className="text-white/75">•••</span>
        </div>
      </div>

      {/* Giant Crimson "CHANDRA" BEHIND the figure (z-10) with RGBA distress mask */}
      <div
        ref={nameWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-[10vh] sm:bottom-[8vh] z-10 flex items-center justify-center will-change-transform"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
        }}
      >
        <div className="relative flex items-center justify-center w-[92vw]" style={{ isolation: 'isolate' }}>
          {/* Separate soft crimson glow behind letters */}
          <span
            aria-hidden="true"
            className="font-anton uppercase leading-[0.84] tracking-[0.02em] text-center whitespace-nowrap absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{
              fontSize: 'clamp(5.4rem, 23.5vw, 22rem)',
              color: 'rgba(224, 20, 28, 0.34)',
              filter: 'blur(26px)',
            }}
          >
            {HERO_NAME}
          </span>

          <h1
            aria-label="CHANDRA"
            className="font-anton uppercase leading-[0.84] tracking-[0.02em] relative z-10 flex items-center justify-center w-full text-center whitespace-nowrap"
            style={{
              fontSize: 'clamp(5.4rem, 23.5vw, 22rem)',
              WebkitMaskImage: `url(${import.meta.env.BASE_URL}assets/grunge-mask.png)`,
              maskImage: `url(${import.meta.env.BASE_URL}assets/grunge-mask.png)`,
              WebkitMaskSize: '520px 520px',
              maskSize: '520px 520px',
            }}
          >
            {HERO_NAME.split('').map((ch, idx) => (
              <span
                key={idx}
                style={{
                  backgroundImage: 'linear-gradient(180deg, #e0141c 0%, #8a0a10 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                }}
                className="hero-chandra-char inline-block opacity-0"
              >
                {ch}
              </span>
            ))}
          </h1>
        </div>
      </div>

      {/* Centered Walking Suit Figure IN FRONT of "CHANDRA" (z-20) */}
      <div
        ref={walkScrollRef}
        style={!walkSettled ? { mixBlendMode: 'screen' } : undefined}
        className="pointer-events-none absolute inset-x-0 bottom-[4vh] z-20 flex items-end justify-center"
      >
        <div
          ref={walkStageRef}
          style={{
            height: '78vh',
            filter: glitching
              ? 'drop-shadow(-5px 0 0 rgba(255,40,40,0.85)) drop-shadow(5px 0 0 rgba(60,220,255,0.85))'
              : undefined,
            animation: walkSettled ? 'hero-breathe 6s ease-in-out infinite' : undefined,
          }}
          className="relative w-full max-w-[1120px] flex items-end justify-center"
        >
          {/* Animated walk video using screen blend during 5s stride, crossfading to crisp transparent-alpha cutout */}
          {!walkSettled && (
            <video
              ref={videoRef}
              src={`${import.meta.env.BASE_URL}assets/walk-loop.mp4`}
              poster={`${import.meta.env.BASE_URL}assets/walk-still.png`}
              autoPlay
              muted
              playsInline
              onEnded={() => setWalkSettled(true)}
              onError={() => setWalkSettled(true)}
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 55% 60% at 50% 45%, #000 55%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 55% 60% at 50% 45%, #000 55%, transparent 100%)',
              }}
              className="h-full w-auto object-contain"
            />
          )}

          {/* Crisp transparent-alpha solid black-suit cutout sitting in front once settled */}
          <img
            src={`${import.meta.env.BASE_URL}assets/walk-cutout.png`}
            alt="G Chandravardhan Reddy tailored black suit portrait"
            className={`h-full w-auto object-contain transition-opacity duration-300 ${
              walkSettled ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0 m-auto'
            }`}
          />
        </div>
      </div>

      {/* Corner Chips & Explore Pill */}
      <div className="pointer-events-none absolute top-24 sm:top-28 right-6 sm:right-12 z-30 font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.22em] text-white/85">
        ◂ SAVEETHA ▸
      </div>

      <div className="absolute bottom-[4vh] inset-x-6 sm:inset-x-12 z-30 flex items-center justify-between gap-4">
        <div className="font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.22em] text-white/90">
          ▸ AI &amp; ML ARCHITECT
        </div>

        <StudioButton href="#projects" variant="solid">
          Explore Work <ArrowDownRight className="w-3.5 h-3.5" />
        </StudioButton>
      </div>
    </section>
  );
}
