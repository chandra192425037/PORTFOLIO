import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { StudioButton } from './CinematicMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Stage 5 B) HERO ("PORTFOLIO" scene):
 * - Portrait rendered as <video src="/assets/hero-loop-pp.mp4"> with mix-blend-mode: screen
 *   and feathered edge mask-image so zero dark rectangle ever shows. Mobile <768px & fallback use PNG.
 * - 3-layer mouse parallax: speckles slow (±6px), portrait medium (±14px), PORTFOLIO opposite (∓18px)
 * - Slow breathing scale 1->1.03 over 8s, 7s periodic face light sweep, chrome shine sweep on PORTFOLIO
 * - Scroll depth: portrait scales up & fades while PORTFOLIO glides slower
 */
export function HeroSection({
  ready,
  replayKey,
}: {
  ready: boolean;
  replayKey: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const speckleWrapRef = useRef<HTMLDivElement>(null);
  const speckleCanvasRef = useRef<HTMLCanvasElement>(null);
  const portraitParallaxRef = useRef<HTMLDivElement>(null);
  const portraitScrollRef = useRef<HTMLDivElement>(null);
  const labelCanvasRef = useRef<HTMLCanvasElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onMove = (e: MouseEvent) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      mouseRef.current.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollProgressRef.current = p;
          if (portraitScrollRef.current) {
            portraitScrollRef.current.style.transform = `scale(${(1 + p * 0.16).toFixed(4)})`;
            portraitScrollRef.current.style.opacity = `${Math.max(0, 1 - p * 1.35).toFixed(3)}`;
          }
          if (titleWrapRef.current) {
            titleWrapRef.current.style.marginBottom = `${Math.round(p * 42)}px`;
          }
        },
      });
    }, section);

    return () => {
      ctx.revert();
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  // Crisp top-to-bottom reveal on portrait entry
  useEffect(() => {
    if (!ready || !portraitScrollRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(portraitScrollRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      return;
    }
    gsap.fromTo(
      portraitScrollRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.45 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 1.5,
        ease: 'power3.out',
      },
    );
  }, [ready, replayKey]);

  // Speckle Particle Canvas + 3-layer mouse parallax
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = speckleCanvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = window.innerWidth < 640 ? 6000 : 22000;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 1;
    let h = 1;
    const resize = () => {
      const rect = section.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const baseX = new Float32Array(count);
    const baseY = new Float32Array(count);
    const dirX = new Float32Array(count);
    const dirY = new Float32Array(count);
    const phase = new Float32Array(count);
    const alpha = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      baseX[i] = u;
      baseY[i] = v;
      const dx = u - 0.5;
      const dy = v - 0.45;
      const len = Math.hypot(dx, dy) || 0.01;
      dirX[i] = (dx / len) * (0.4 + Math.random() * 0.9);
      dirY[i] = (dy / len) * (0.4 + Math.random() * 0.9);
      phase[i] = Math.random() * Math.PI * 2;
      alpha[i] = 0.07 + Math.random() * 0.42;
    }

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(section);

    let raf = 0;
    let t = 0;
    const size = Math.max(1, Math.round(1.05 * dpr));

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      if (!reducedMotion) t += 0.008;

      const disp = scrollProgressRef.current;
      const mx = mouseRef.current;
      mx.cx += (mx.tx - mx.cx) * 0.06;
      mx.cy += (mx.ty - mx.cy) * 0.06;

      if (!reducedMotion) {
        if (speckleWrapRef.current) {
          speckleWrapRef.current.style.transform = `translate3d(${(mx.cx * 6).toFixed(1)}px, ${(mx.cy * 4).toFixed(1)}px, 0)`;
        }
        if (portraitParallaxRef.current) {
          portraitParallaxRef.current.style.transform = `translate3d(${(mx.cx * 14).toFixed(1)}px, ${(mx.cy * 9).toFixed(1)}px, 0)`;
        }
        if (titleWrapRef.current) {
          titleWrapRef.current.style.transform = `translate3d(${(-mx.cx * 18).toFixed(1)}px, ${(-mx.cy * 10).toFixed(1)}px, 0)`;
        }
      }

      ctx.clearRect(0, 0, w, h);
      const fadeOut = Math.max(0, 1 - disp * 1.15);
      if (fadeOut <= 0.01) return;

      for (let i = 0; i < count; i++) {
        const p = phase[i];
        const driftX = Math.sin(t + p + baseY[i] * 5.0) * 0.0055;
        const driftY = Math.cos(t * 0.8 + p + baseX[i] * 4.0) * 0.0055;
        const px = (baseX[i] + driftX + dirX[i] * disp * 0.65) * w;
        const py = (baseY[i] + driftY + dirY[i] * disp * 0.65) * h;
        if (px < 0 || px >= w || py < 0 || py >= h) continue;
        const a = alpha[i] * fadeOut * (0.7 + 0.3 * Math.sin(t * 2.0 + p));
        ctx.fillStyle = `rgba(244,244,255,${a.toFixed(2)})`;
        ctx.fillRect(px, py, size, size);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  // Bottom-left "AI & ML ARCHITECT" assembled from sampled pixels
  useEffect(() => {
    if (!ready) return;
    const canvas = labelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 280;
    const H = 34;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const off = document.createElement('canvas');
    off.width = W * dpr;
    off.height = H * dpr;
    const octx = off.getContext('2d');
    if (!octx) return;

    octx.fillStyle = '#ffffff';
    octx.font = `700 ${Math.round(14 * dpr)}px "JetBrains Mono", monospace`;
    octx.textBaseline = 'middle';
    octx.fillText('AI & ML ARCHITECT', 2 * dpr, (H * dpr) / 2);

    const imgData = octx.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(1, Math.round(1.5 * dpr));
    const targets: { tx: number; ty: number; sx: number; sy: number; a: number }[] = [];

    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const alphaByte = imgData[(y * off.width + x) * 4 + 3];
        if (alphaByte > 90) {
          targets.push({
            tx: x,
            ty: y,
            sx: x + (Math.random() - 0.5) * 120 * dpr,
            sy: y + (Math.random() - 0.5) * 50 * dpr,
            a: alphaByte / 255,
          });
        }
      }
    }

    const start = performance.now();
    const duration = reducedMotion ? 10 : 1400;
    let raf = 0;

    const draw = (now: number) => {
      const rawP = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - rawP, 3);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < targets.length; i++) {
        const p = targets[i];
        const x = p.sx + (p.tx - p.sx) * ease;
        const y = p.sy + (p.ty - p.sy) * ease;
        ctx.fillStyle = `rgba(255,255,255,${(p.a * (0.25 + 0.75 * ease)).toFixed(2)})`;
        ctx.fillRect(x, y, step, step);
      }
      if (rawP < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(raf);
  }, [ready, replayKey]);

  const usePosterOnly = isMobile || videoFailed;

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#050505] flex flex-col justify-end pb-10 sm:pb-14 pt-28"
    >
      {/* Layer 1: Slow-parallax Speckle Particle Canvas */}
      <div
        ref={speckleWrapRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <canvas ref={speckleCanvasRef} aria-hidden="true" className="w-full h-full block" />
      </div>

      {/* Side Margin Arrow Bullets */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-between absolute left-6 top-32 bottom-36 z-20 text-[10px] text-white/45 font-mono-tech"
      >
        <span>▸</span>
        <span>▸</span>
        <span>▸</span>
        <span>▸</span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-between absolute right-6 top-32 bottom-36 z-20 text-[10px] text-white/45 font-mono-tech"
      >
        <span>◂</span>
        <span>◂</span>
        <span>◂</span>
        <span>◂</span>
      </div>

      {/* Top "WELCOME TO MY WORLD" dotted tag (>=48px below fixed nav) */}
      <div className="relative z-20 flex justify-center pt-4 pb-2 pointer-events-none">
        <div className="inline-flex items-center gap-3 font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.26em] text-white/80">
          <span className="tracking-[0.3em] text-[#FF4D2E]">•••</span>
          <span>WELCOME TO MY WORLD</span>
          <span className="tracking-[0.3em] text-[#FF4D2E]">•••</span>
        </div>
      </div>

      {/* Layer 2: Portrait Video / Poster with mix-blend-mode: screen + feathered edge mask (zero dark box) */}
      <div className="pointer-events-none absolute inset-x-0 top-[76px] bottom-10 flex items-center justify-center">
        <div ref={portraitParallaxRef} className="will-change-transform">
          <div ref={portraitScrollRef} className="will-change-transform">
            <div
              style={{
                mixBlendMode: 'screen',
                WebkitMaskImage:
                  'radial-gradient(ellipse 80% 90% at 50% 54%, #000 64%, transparent 98%)',
                maskImage:
                  'radial-gradient(ellipse 80% 90% at 50% 54%, #000 64%, transparent 98%)',
              }}
              className="hero-breathe relative w-[min(94vw,1120px)] h-[76vh] max-h-[760px] overflow-hidden flex items-center justify-center"
            >
              {usePosterOnly ? (
                <img
                  src={`${import.meta.env.BASE_URL}assets/portrait-hero.png`}
                  alt="G Chandravardhan Reddy editorial halftone portrait"
                  className="w-full h-full object-contain select-none contrast-125"
                />
              ) : (
                <video
                  src={`${import.meta.env.BASE_URL}assets/hero-loop-pp.mp4`}
                  poster={`${import.meta.env.BASE_URL}assets/portrait-hero.png`}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={() => setVideoFailed(true)}
                  className="w-full h-full object-contain select-none contrast-125"
                />
              )}

              {/* Subtle fine halftone overlay */}
              <div className="absolute inset-0 halftone-dots opacity-15 mix-blend-overlay pointer-events-none" />

              {/* Soft light sweep across the face every ~7s */}
              <div
                aria-hidden="true"
                className="hero-face-sweep pointer-events-none absolute inset-y-0 w-1/3"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), rgba(255,77,46,0.12), transparent)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom dark fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
      />

      {/* Layer 3: Giant Chrome "PORTFOLIO" (~90vw) with opposite parallax + shine sweep */}
      <div className="relative z-10 w-full max-w-[1460px] mx-auto px-4 sm:px-8 mt-auto">
        <div ref={titleWrapRef} className="will-change-transform text-center">
          <h1 className="chrome-text chrome-shine text-[clamp(3.8rem,15.6vw,14.5rem)] font-black uppercase leading-[0.84] tracking-[-0.055em] select-none">
            PORTFOLIO
          </h1>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <canvas ref={labelCanvasRef} className="block" />
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D2E]" />
              <span>G Chandravardhan Reddy · Saveetha School of Engineering</span>
            </div>
          </div>

          <StudioButton href="#projects" variant="solid">
            Explore Work <ArrowDownRight className="w-3.5 h-3.5" />
          </StudioButton>
        </div>
      </div>
    </section>
  );
}
