import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChromeText } from './ChromeText';

gsap.registerPlugin(ScrollTrigger);

/**
 * Fix 3 CLOSING "LET'S BUILD":
 * - Section padding-top = nav height + 24px (100px) so head is never cropped by navbar
 * - Image/video: object-fit: cover; object-position: 70% 8%
 * - Bottom smeared bumper/wheel patches hidden via mask-image: linear-gradient(#000 65%, transparent 98%)
 * - "LET'S BUILD" stays strictly on ONE line (white-space: nowrap; clamp(56px, 10.5vw, 190px)),
 *   left-aligned with padding-left: 6vw, vertically centered, via leaf-character <ChromeText>
 */
export function ClosingShot() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    const word = wordRef.current;
    if (!section || !media || !word) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.fromTo(
        media,
        { scale: 1 },
        {
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );

      gsap.fromTo(
        word,
        { x: -32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 72%',
            once: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const usePosterOnly = isMobile || videoFailed;

  const mediaStyle: React.CSSProperties = {
    objectFit: 'cover',
    objectPosition: '70% 8%',
    WebkitMaskImage: 'linear-gradient(#000 65%, transparent 98%)',
    maskImage: 'linear-gradient(#000 65%, transparent 98%)',
  };

  return (
    <section
      ref={sectionRef}
      style={{ paddingTop: '100px' }}
      className="relative z-10 w-full h-[80vh] min-h-[540px] max-h-[820px] overflow-hidden bg-[#050505] flex items-center"
    >
      {/* Full-bleed background video / poster with top headroom below fixed navbar and lower fade */}
      <div
        ref={mediaRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[76px] will-change-transform"
      >
        {usePosterOnly ? (
          <img
            src={`${import.meta.env.BASE_URL}assets/closing.png`}
            alt="Closing editorial studio frame"
            loading="lazy"
            style={mediaStyle}
            className="w-full h-full"
          />
        ) : (
          <video
            src={`${import.meta.env.BASE_URL}assets/closing-loop-pp.mp4`}
            poster={`${import.meta.env.BASE_URL}assets/closing.png`}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            style={mediaStyle}
            className="w-full h-full"
          />
        )}
      </div>

      {/* Vignette & subtle film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 90% at 68% 45%, transparent 25%, rgba(5,5,5,0.72) 95%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}assets/grain.png)` }}
      />

      {/* Giant single-line "LET'S BUILD" left-aligned at 6vw */}
      <div
        ref={wordRef}
        style={{ paddingLeft: '6vw', paddingRight: '6vw' }}
        className="relative z-10 w-full select-none flex flex-col justify-center"
      >
        <h2
          style={{ fontSize: 'clamp(56px, 9.2vw, 165px)' }}
          className="font-black uppercase leading-[0.88] tracking-[-0.045em] whitespace-nowrap"
        >
          <ChromeText text="LET'S BUILD" nowrap />
        </h2>
        <p className="mt-4 font-mono-tech text-xs uppercase tracking-[0.22em] text-white/80">
          07 · NEXT CHAPTER · READY TO SHIP
        </p>
      </div>

      {/* Side Micro-Quotes */}
      <div className="pointer-events-none hidden md:flex absolute inset-x-10 bottom-8 z-20 justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/75">
        <div className="space-y-1">
          <div>IDEAS · MODELS · REAL IMPACT</div>
          <div className="text-[#FF4D2E]">SAVEETHA · CHENNAI</div>
        </div>
        <div className="text-right space-y-1">
          <div>DESIGN · TRAIN · SHIP · REPEAT</div>
          <div className="text-white/55">AI &amp; ML ARCHITECT</div>
        </div>
      </div>
    </section>
  );
}
