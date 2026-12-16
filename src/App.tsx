import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ENGINEERING_PROJECTS, PORTFOLIO_PROFILE } from './data/projects';
import { BespokeCursor } from './components/CinematicMotion';
import { IntroLoader } from './components/IntroLoader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { TechnicalUniverse } from './components/TechnicalUniverse';
import { JourneyThroughTime } from './components/JourneyThroughTime';
import { CurvedProjectsGallery } from './components/CurvedProjectsGallery';
import { FaqSection } from './components/FaqSection';
import { ClosingShot } from './components/ClosingShot';
import { ContactSection } from './components/ContactSection';
import { RedFlashDivider } from './components/RedFlashDivider';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  // Always plays intro loader on every load unless ?skipintro=1 is passed for dev
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('skipintro') === '1';
  });
  const [replayKey, setReplayKey] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;

    lenis.on('scroll', ScrollTrigger.update);

    if (typeof window !== 'undefined' && window.location.hash) {
      const targetEl = document.querySelector(window.location.hash);
      if (targetEl instanceof HTMLElement) {
        window.setTimeout(() => {
          lenis.scrollTo(targetEl, { immediate: true });
        }, 60);
      }
    }

    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.utils.toArray<HTMLElement>('.cinema-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, scale: 0.985, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('.split-heading').forEach((el) => {
        gsap.fromTo(
          el,
          { y: '105%', opacity: 0.25 },
          {
            y: '0%',
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleReplayHero = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        duration: 1.25,
        onComplete: () => setReplayKey((k) => k + 1),
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => setReplayKey((k) => k + 1), 650);
    }
  };

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#050505] text-white">
      {!introDone && <IntroLoader onDone={() => setIntroDone(true)} />}

      <BespokeCursor />

      <div
        className={`transition-opacity duration-700 ${
          introDone ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <Navbar />
      </div>

      <main>
        <HeroSection ready={introDone} replayKey={replayKey} />
        <RedFlashDivider />
        <AboutSection />
        <RedFlashDivider />
        <TechnicalUniverse />
        <RedFlashDivider />
        <JourneyThroughTime />
        <RedFlashDivider />
        <CurvedProjectsGallery projects={ENGINEERING_PROJECTS} />
        <RedFlashDivider />
        <FaqSection />
        <RedFlashDivider />
        <div id="contact">
          <ClosingShot />
          <ContactSection onReplayHero={handleReplayHero} />
        </div>
      </main>

      <footer className="relative z-10 px-6 sm:px-10 py-8 border-t border-white/[0.08] bg-[#050505]">
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] text-zinc-500">
          <span>{PORTFOLIO_PROFILE.fullName}</span>
          <span>Saveetha School of Engineering · AI &amp; ML Architect</span>
        </div>
      </footer>
    </div>
  );
}
