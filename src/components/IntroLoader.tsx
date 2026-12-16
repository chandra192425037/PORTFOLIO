import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const SOURCE_WORD = 'CHANDRA';
const TARGET_WORD = 'PORTFOLIO';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&*';

/**
 * 1) INTRO LOADER (~6s sequence, plays once per load, skipped on prefers-reduced-motion):
 * - Transparent wrappers (zero visible box/rectangle behind letters)
 * - Huge clamp(64px, 14vw, 240px) chrome letters
 * - Soft radial-gradient glow on its own pointer-events:none layer
 */
export function IntroLoader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef<HTMLDivElement>(null);
  const lettersWrapRef = useRef<HTMLDivElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);

  const [chars, setChars] = useState<string[]>(SOURCE_WORD.split(''));

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }

    const root = rootRef.current;
    const halo = haloRef.current;
    const dot = dotRef.current;
    const stroke = strokeRef.current;
    const lettersWrap = lettersWrapRef.current;
    const dustCanvas = dustCanvasRef.current;
    if (!root || !halo || !dot || !stroke || !lettersWrap || !dustCanvas) {
      onDone();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = (dustCanvas.width = Math.round(window.innerWidth * dpr));
    const ch = (dustCanvas.height = Math.round(window.innerHeight * dpr));
    const ctx = dustCanvas.getContext('2d');
    let dustRaf = 0;
    let dustOpacity = 0;
    let dustSpread = 0;

    const dustCount = window.innerWidth < 640 ? 1800 : 4500;
    const dust = Array.from({ length: dustCount }, () => ({
      ang: Math.random() * Math.PI * 2,
      dist: Math.random() * 0.65,
      speed: 0.4 + Math.random() * 1.4,
      size: (0.6 + Math.random() * 1.4) * dpr,
      alpha: 0.3 + Math.random() * 0.7,
    }));

    const renderDust = () => {
      dustRaf = requestAnimationFrame(renderDust);
      if (!ctx || dustOpacity <= 0.005) {
        if (ctx) ctx.clearRect(0, 0, cw, ch);
        return;
      }
      ctx.clearRect(0, 0, cw, ch);
      const cx = cw * 0.5;
      const cy = ch * 0.5;
      const maxR = Math.hypot(cw, ch) * 0.55;
      for (const p of dust) {
        const r = (p.dist * 0.35 + dustSpread * p.speed * 0.65) * maxR;
        const x = cx + Math.cos(p.ang) * r;
        const y = cy + Math.sin(p.ang) * r * 0.55;
        ctx.fillStyle = `rgba(240, 240, 255, ${(p.alpha * dustOpacity).toFixed(3)})`;
        ctx.fillRect(x, y, p.size, p.size);
      }
    };
    dustRaf = requestAnimationFrame(renderDust);

    const letterEls = Array.from(lettersWrap.querySelectorAll<HTMLElement>('.intro-letter'));
    let scrambleTimer = 0;

    const tl = gsap.timeline({
      onComplete: () => {
        cancelAnimationFrame(dustRaf);
        onDone();
      },
    });

    // t0: soft lavender-white radial glow
    tl.fromTo(
      halo,
      { opacity: 0.35, scale: 0.85 },
      { opacity: 0.7, scale: 1.0, duration: 0.6, ease: 'power2.out' },
      0,
    );

    // t0.6: pulsing white dot
    tl.fromTo(
      dot,
      { opacity: 0, scale: 0.3 },
      { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' },
      0.6,
    ).to(dot, { scale: 1.5, duration: 0.22, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.95);

    // t1.4: dot stretches vertically into thin glowing stroke
    tl.to(dot, { opacity: 0, duration: 0.15 }, 1.4)
      .fromTo(
        stroke,
        { opacity: 0, scaleY: 0.12 },
        { opacity: 1, scaleY: 1, duration: 0.48, ease: 'power3.out' },
        1.4,
      )
      .to(halo, { opacity: 1, scale: 1.65, duration: 0.5, ease: 'power2.out' }, 1.4);

    // t2.0: "CHANDRA" letters burst out with 3D rotation
    letterEls.forEach((el, i) => {
      const rx = (i % 2 === 0 ? 1 : -1) * (120 + Math.random() * 140);
      const ry = (i % 3 === 0 ? -1 : 1) * (140 + Math.random() * 160);
      const rz = (Math.random() - 0.5) * 90;
      const startX = (3 - i) * 32;
      tl.fromTo(
        el,
        {
          opacity: 0,
          x: startX,
          z: -280,
          rotateX: rx,
          rotateY: ry,
          rotateZ: rz,
          scale: 0.35,
        },
        {
          opacity: 1,
          x: 0,
          z: 0,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          scale: 1,
          duration: 0.72,
          ease: 'back.out(1.7)',
        },
        2.0 + i * 0.08,
      );
    });

    tl.to(stroke, { opacity: 0, scaleY: 0.4, duration: 0.4, ease: 'power2.in' }, 2.65);

    // t3.4 to t4.2: subtle shine pulse via opacity on separate glow nodes (no filter on background-clip:text!)
    const glowEls = Array.from(lettersWrap.querySelectorAll<HTMLElement>('.intro-letter-glow'));
    tl.to(
      glowEls,
      {
        opacity: 0.95,
        duration: 0.4,
        stagger: 0.05,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut',
      },
      3.4,
    );

    // t4.2 to t5.2: per-letter scramble morph -> "PORTFOLIO"
    tl.add(() => {
      const start = performance.now();
      const targetLen = TARGET_WORD.length;
      const tick = (now: number) => {
        const elapsed = now - start;
        const next: string[] = [];
        let allDone = true;
        for (let idx = 0; idx < targetLen; idx++) {
          const settleAt = idx * 72 + 240;
          if (elapsed >= settleAt) {
            next.push(TARGET_WORD[idx]);
          } else {
            allDone = false;
            next.push(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
          }
        }
        setChars(next);
        if (!allDone && elapsed < 1100) {
          scrambleTimer = requestAnimationFrame(tick);
        } else {
          setChars(TARGET_WORD.split(''));
        }
      };
      scrambleTimer = requestAnimationFrame(tick);
    }, 4.2);

    // t5.4: speckle burst + smooth fade to Hero
    const dustState = { opacity: 0, spread: 0 };
    tl.to(
      dustState,
      {
        opacity: 1,
        spread: 0.35,
        duration: 0.32,
        ease: 'power2.out',
        onUpdate: () => {
          dustOpacity = dustState.opacity;
          dustSpread = dustState.spread;
        },
      },
      5.35,
    )
      .to(
        dustState,
        {
          opacity: 0,
          spread: 1.0,
          duration: 0.45,
          ease: 'power2.in',
          onUpdate: () => {
            dustOpacity = dustState.opacity;
            dustSpread = dustState.spread;
          },
        },
        5.68,
      )
      .to(root, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 5.68);

    return () => {
      tl.kill();
      cancelAnimationFrame(dustRaf);
      cancelAnimationFrame(scrambleTimer);
    };
  }, [onDone]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] bg-[#050505] flex items-center justify-center overflow-hidden select-none"
    >
      <canvas
        ref={dustCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Separate absolutely positioned radial-gradient glow (no rectangle border) */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-40 h-40 rounded-full opacity-0"
        style={{
          background:
            'radial-gradient(circle, rgba(233,233,255,0.36) 0%, rgba(140,140,171,0.10) 50%, transparent 74%)',
        }}
      />

      <div
        ref={dotRef}
        className="pointer-events-none absolute w-2.5 h-2.5 rounded-full bg-white opacity-0 shadow-[0_0_24px_rgba(255,255,255,0.95)]"
      />

      <div
        ref={strokeRef}
        className="pointer-events-none absolute w-[3px] h-28 rounded-full bg-gradient-to-b from-white via-[#e9e9ff] to-white opacity-0 shadow-[0_0_28px_rgba(233,233,255,0.95)]"
      />

      {/* Completely transparent letter stage (no background/backdrop-filter/mix-blend) */}
      <div
        ref={lettersWrapRef}
        style={{ perspective: '1000px', background: 'transparent' }}
        className="relative w-full px-3 flex items-center justify-center bg-transparent"
      >
        <div
          className="flex items-center justify-center gap-[0.02em]"
          style={{ isolation: 'isolate', background: 'transparent' }}
        >
          {chars.map((ch, idx) => (
            <span
              key={idx}
              style={{
                transformStyle: 'preserve-3d',
                fontSize: 'clamp(56px, 14vw, 230px)',
                background: 'transparent',
              }}
              className="intro-letter relative inline-block font-black tracking-[-0.04em] leading-none"
            >
              <span
                aria-hidden="true"
                className="intro-letter-glow pointer-events-none select-none absolute inset-0"
                style={{
                  color: 'rgba(180, 180, 255, 0.55)',
                  filter: 'blur(18px)',
                  opacity: 0.45,
                }}
              >
                {ch}
              </span>
              <span className="chrome-leaf relative z-10 inline-block">{ch}</span>
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="fixed bottom-6 right-6 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 hover:text-[#FF4D2E] transition-colors"
      >
        Skip Intro
      </button>
    </div>
  );
}
