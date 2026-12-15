import type { EngineeringProject } from '../data/projects';

export function ProjectArtwork({
  project,
  focalMm = 35,
  aperture = 'f/2.0',
}: {
  project: EngineeringProject;
  focalMm?: number;
  aperture?: string;
}) {
  const src = `${import.meta.env.BASE_URL}${project.image}`;

  return (
    <div className="relative w-full h-full bg-[#0b0b0d] overflow-hidden select-none">
      <img
        src={src}
        alt={project.title}
        loading="lazy"
        className="w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-[#060809]/45" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-45 group-hover:opacity-25 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(6, 7, 10, 0.65) 100%)',
        }}
      />

      {/* Smoked plate optical badge (open-higgsfield contrast plate) */}
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[rgba(6,9,8,0.72)] backdrop-blur-md border border-white/[0.1] font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#f6faf8]/90 tabular-nums">
        {focalMm}MM · {aperture}
      </div>
    </div>
  );
}
