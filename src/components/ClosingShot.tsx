import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LETTERS = "LET'S BUILD".split('');

/**
 * Stage 5 F) CLOSING "LET'S BUILD":
 * - Full-bleed /assets/closing-loop-pp.mp4 (poster /assets/closing.png, subject on right third)
 * - Mobile <768px falls back to poster image
 * - Giant chrome-white "LET'S BUILD" (~11vw) on left empty red space, revealed letter by letter on scroll-enter
 * - Slow push-in scale 1 -> 1.06, vignette, subtle film grain, side captions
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

      // Slow push-in scale 1 -> 1.06 on scroll
      gsap.fromTo(
        media,
        { scale: 1 },
        {
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );

      // Letter-by-letter reveal on scroll-enter
      const charEls = word.querySelectorAll<HTMLElement>('.closing-char');
      gsap.fromTo(
        charEls,
        { y: '105%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.65,
          stagger: 0.045,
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

  return (
    <section
      ref={sectionRef}
      className="relative z-10 w-full h-[74vh] min-h-[500px] max-h-[780px] overflow-hidden bg-[#050505] flex items-center"
    >
      {/* Slow push-in full-bleed background video / poster */}
      <div
        ref={mediaRef}
        className="pointer-events-none absolute inset-0 w-full h-full will-change-transform"
      >
        {usePosterOnly ? (
          <img
            src={`${import.meta.env.BASE_URL}assets/closing.png`}
            alt="Closing editorial studio frame"
            loading="lazy"
            className="w-full h-full object-cover object-right"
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
            className="w-full h-full object-cover object-right"
          />
        )}
      </div>

      {/* Left readability vignette + top/bottom cinema fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 68% 48%, transparent 25%, rgba(5,5,5,0.68) 92%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#050505] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] to-transparent"
      />

      {/* Giant Chrome-White "LET'S BUILD" (~11vw) on left empty red space */}
      <div
        ref={wordRef}
        className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-12 select-none"
      >
        <div className="max-w-[66%] sm:max-w-[60%]">
          <div className="flex flex-wrap items-baseline leading-[0.88] tracking-[-0.05em]">
            {LETTERS.map((ch, idx) => (
              <span key={idx} className="inline-block overflow-hidden">
                <span className="closing-char inline-block chrome-text text-[clamp(3rem,11vw,10.5rem)] font-black uppercase">
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              </span>
            ))}
          </div>
          <p className="mt-4 font-mono-tech text-xs uppercase tracking-[0.22em] text-white/80">
            07 · NEXT CHAPTER · READY TO SHIP
          </p>
        </div>
      </div>

      {/* Side Micro-Quotes */}
      <div className="pointer-events-none hidden md:flex absolute inset-x-10 bottom-10 z-20 justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/75">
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
