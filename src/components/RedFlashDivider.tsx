import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Thin red light-flash divider line between sections, sweeping horizontally on scroll-enter.
 */
export function RedFlashDivider() {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        el,
        { scaleX: 0.08, opacity: 0.2 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10">
      <div className="relative h-px w-full bg-white/[0.08] overflow-hidden">
        <div
          ref={lineRef}
          className="h-full w-full origin-left bg-gradient-to-r from-transparent via-[#FF4D2E] to-transparent shadow-[0_0_14px_rgba(255,77,46,0.9)]"
        />
      </div>
    </div>
  );
}
