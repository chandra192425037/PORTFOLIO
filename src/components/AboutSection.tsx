import { PORTFOLIO_PROFILE } from '../data/projects';
import { ChromeText } from './ChromeText';

/**
 * 3) INTRO SECTION:
 * - Left column: Chrome "Intro" heading via <ChromeText> (zero gray box),
 *   plus halftone sunglasses portrait (/assets/portrait-hero.png) cleanly positioned in the
 *   empty left area below it with mix-blend-mode: screen & radial fade mask.
 * - Right column: Glass bio & stats card.
 */
export function AboutSection() {
  return (
    <section
      id="about"
      className="relative z-10 px-6 sm:px-10 py-24 sm:py-32 max-w-[1380px] mx-auto border-t border-white/[0.08]"
    >
      <div className="cinema-reveal grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E] mb-3">
            02 · PROFILE
          </div>
          <h2 className="text-[clamp(3.4rem,8.5vw,7.2rem)] font-black tracking-[-0.045em] leading-[0.88]">
            <ChromeText text="Intro" />
          </h2>

          {/* Halftone sunglasses portrait in empty left area */}
          <div className="relative mt-6 w-full max-w-[340px] mx-auto lg:mx-0">
            <img
              src={`${import.meta.env.BASE_URL}assets/portrait-hero.png`}
              alt="G Chandravardhan Reddy halftone sunglasses portrait"
              loading="lazy"
              className="w-full h-auto object-contain select-none contrast-125"
              style={{
                mixBlendMode: 'screen',
                WebkitMaskImage:
                  'radial-gradient(ellipse 55% 60% at 50% 45%, #000 55%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 55% 60% at 50% 45%, #000 55%, transparent 100%)',
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-8">
          <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-7 sm:p-10 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
            <p className="text-lg sm:text-2xl font-medium text-white leading-snug tracking-tight">
              I&apos;m{' '}
              <span className="font-editorial italic font-normal text-[#FF4D2E]">
                {PORTFOLIO_PROFILE.fullName}
              </span>
              , a {PORTFOLIO_PROFILE.degreeLine}.
            </p>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              I architect end-to-end machine learning pipelines, train computer vision
              and fact-checked NLP systems, engineer cloud failover &amp; security
              auditors, and pair every model with interactive 3D interfaces that anyone
              can run and verify live.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/[0.08] font-mono-tech">
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  13+
                </div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-zinc-500 mt-1">
                  Shipped Systems
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-[#FF4D2E] tabular-nums">
                  154 FPS
                </div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-zinc-500 mt-1">
                  INT8 Vision Peak
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  56
                </div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-zinc-500 mt-1">
                  Crypto Tests
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
