import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronDown, Github } from 'lucide-react';
import type { EngineeringProject } from '../data/projects';

gsap.registerPlugin(ScrollTrigger);

function SplitSerifTitle({ title }: { title: string }) {
  const parts = title.trim().split(/\s+/);
  if (parts.length < 2) {
    return <span>{title}</span>;
  }
  const first = parts.slice(0, -1).join(' ');
  const last = parts[parts.length - 1];
  return (
    <>
      <span>{first} </span>
      <span className="font-editorial italic font-normal text-[#FF4D2E]">{last}</span>
    </>
  );
}

/**
 * 5) FEATURED ENGINEERING (Vertical alternating laptop-mockup showcase):
 * - Section label "05 · SELECTED WORK" (red mono) + chrome heading "Featured Engineering"
 * - Vertical scroll blocks alternating image-left / text-right and reverse
 * - Image scales 0.92 -> 1 + slow parallax, title masked slide-up, subtle sticky overlap
 */
export function FeaturedEngineering({
  projects,
  onOpenProject,
}: {
  projects: EngineeringProject[];
  onOpenProject: (proj: EngineeringProject, e: React.MouseEvent<HTMLElement>) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [showAll, setShowAll] = useState(false);

  const flagshipOrder = [
    'NLP-PROJECT',
    'CV-PROJECT',
    'TINS-PROJECT',
    'CLOUD-PROJECT',
    'COMPILER-PROJECT',
    'CNS-PROJECT',
  ];
  const orderedProjects = [
    ...flagshipOrder
      .map((id) => projects.find((p) => p.id === id))
      .filter((p): p is EngineeringProject => Boolean(p)),
    ...projects.filter((p) => !flagshipOrder.includes(p.id)),
  ];

  const visibleProjects = showAll ? orderedProjects : orderedProjects.slice(0, 6);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.utils.toArray<HTMLElement>('.feat-block').forEach((block) => {
        const imgBox = block.querySelector<HTMLElement>('.feat-img-wrap');
        const imgParallax = block.querySelector<HTMLElement>('.feat-img-parallax');
        const titleInner = block.querySelector<HTMLElement>('.feat-title-inner');

        if (imgBox) {
          gsap.fromTo(
            imgBox,
            { scale: 0.92, opacity: 0.72 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: block,
                start: 'top 85%',
                once: true,
              },
            },
          );
        }

        if (imgParallax) {
          gsap.fromTo(
            imgParallax,
            { y: 18 },
            {
              y: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: block,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }

        if (titleInner) {
          gsap.fromTo(
            titleInner,
            { y: '108%' },
            {
              y: '0%',
              duration: 0.78,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: block,
                start: 'top 82%',
                once: true,
              },
            },
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [visibleProjects.length]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 px-6 sm:px-10 py-24 sm:py-32 max-w-[1380px] mx-auto border-t border-white/[0.08]"
    >
      <div className="cinema-reveal space-y-3 mb-16 sm:mb-24">
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D2E]">
          05 · SELECTED WORK
        </div>
        <h2 className="chrome-text text-[clamp(2.6rem,7vw,5.8rem)] font-black tracking-[-0.04em] leading-[0.92]">
          Featured Engineering
        </h2>
      </div>

      {/* Alternating Vertical Project Blocks */}
      <div className="space-y-16 sm:space-y-24">
        {visibleProjects.map((proj, index) => {
          const reverse = index % 2 === 1;
          const imgSrc = `${import.meta.env.BASE_URL}assets/projects/${proj.id}.png`;

          return (
            <article
              key={proj.id}
              onClick={(e) => onOpenProject(proj, e)}
              data-cursor="INSPECT ↗"
              className="feat-block group relative cursor-pointer lg:sticky lg:top-24 rounded-3xl border border-white/[0.09] bg-[#070709]/95 backdrop-blur-md p-5 sm:p-8 lg:p-10 shadow-[0_-18px_60px_rgba(0,0,0,0.85)] hover:border-[#FF4D2E]/70 transition-colors duration-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Laptop-Mockup Image */}
                <div
                  className={`lg:col-span-7 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="feat-img-wrap relative aspect-[16/10] rounded-2xl overflow-hidden bg-black border border-white/[0.08] shadow-[0_24px_70px_-15px_rgba(255,77,46,0.18)] group-hover:shadow-[0_28px_80px_-12px_rgba(255,77,46,0.34)] transition-shadow duration-500">
                    <div className="feat-img-parallax w-full h-full">
                      <img
                        src={imgSrc}
                        alt={`${proj.title} laptop dashboard mockup`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20"
                    />
                    <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/[0.12] font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-300 tabular-nums">
                      {String(index + 1).padStart(2, '0')} · {proj.category}
                    </div>
                  </div>
                </div>

                {/* Editorial Details */}
                <div
                  className={`lg:col-span-5 space-y-5 ${
                    reverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF4D2E]">
                    {proj.highlight}
                  </div>

                  <div className="overflow-hidden">
                    <h3 className="feat-title-inner text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-[-0.03em] leading-[1.04] text-white">
                      <SplitSerifTitle title={proj.title} />
                    </h3>
                  </div>

                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed line-clamp-3">
                    {proj.story}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {proj.stack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] font-mono-tech text-[10px] uppercase tracking-wider text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 flex items-center gap-5">
                    <span className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.14em] text-white group-hover:text-[#FF4D2E] transition-colors">
                      Explore Architecture
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>

                    <a
                      href={proj.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.14em] text-zinc-500 hover:text-white transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" /> Code
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {projects.length > 6 && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-white/[0.16] bg-white/[0.03] font-mono-tech text-xs uppercase tracking-[0.16em] text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
          >
            <span>
              {showAll
                ? 'Collapse Extra Builds'
                : `Show All ${projects.length} Engineering Systems`}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${
                showAll ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      )}
    </section>
  );
}
