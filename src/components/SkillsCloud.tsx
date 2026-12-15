import { motion } from 'framer-motion';

const SKILLS = [
  { name: 'Python', x: 8, y: 14, dur: 7.5 },
  { name: 'PyTorch', x: 26, y: 26, dur: 9.2 },
  { name: 'LLMs', x: 46, y: 12, dur: 8.1 },
  { name: 'RAG', x: 66, y: 22, dur: 6.8 },
  { name: 'LangChain', x: 82, y: 14, dur: 8.7 },
  { name: 'Transformers', x: 14, y: 48, dur: 9.5 },
  { name: 'FastAPI', x: 35, y: 56, dur: 7.4 },
  { name: 'React', x: 55, y: 44, dur: 8.9 },
  { name: 'Three.js', x: 74, y: 52, dur: 7.1 },
  { name: 'Docker', x: 88, y: 42, dur: 8.4 },
  { name: 'GLSL Shaders', x: 20, y: 78, dur: 9.0 },
  { name: 'scikit-learn', x: 42, y: 80, dur: 7.9 },
  { name: 'TypeScript', x: 62, y: 74, dur: 8.3 },
  { name: 'OpenCV', x: 80, y: 82, dur: 7.2 },
  { name: 'SQLite', x: 10, y: 64, dur: 6.9 },
  { name: 'GSAP', x: 50, y: 66, dur: 8.6 },
  { name: 'Tailwind CSS', x: 70, y: 36, dur: 7.8 },
  { name: 'NumPy / SciPy', x: 30, y: 38, dur: 9.1 },
];

/**
 * 4. SKILLS:
 * Scattered word-cloud in small mono text that drifts slowly and brightens on hover.
 */
export function SkillsCloud() {
  return (
    <section
      id="skills"
      className="relative z-10 px-6 sm:px-10 py-20 max-w-[1380px] mx-auto border-t border-white/[0.08]"
    >
      <div className="cinema-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E] mb-2">
            04 · STACK FIELD
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
            Core Arsenal
          </h2>
        </div>
        <span className="font-mono-tech text-xs text-zinc-500">
          Hover any node to illuminate
        </span>
      </div>

      {/* Scattered desktop word cloud */}
      <div className="hidden md:block relative h-[340px] rounded-3xl border border-white/[0.08] bg-[#08080a] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 halftone-dots opacity-20 pointer-events-none"
        />
        {SKILLS.map((skill, idx) => (
          <motion.span
            key={skill.name}
            style={{ left: `${skill.x}%`, top: `${skill.y}%` }}
            animate={{
              x: [0, idx % 2 === 0 ? 12 : -12, 0],
              y: [0, idx % 3 === 0 ? -10 : 10, 0],
            }}
            transition={{
              duration: skill.dur,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            whileHover={{ scale: 1.18 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 font-mono-tech text-xs sm:text-sm tracking-[0.14em] uppercase text-zinc-500 hover:text-white hover:drop-shadow-[0_0_12px_rgba(255,77,46,0.9)] px-3 py-1.5 rounded-full hover:bg-[#FF4D2E]/15 hover:border hover:border-[#FF4D2E]/60 transition-colors cursor-default select-none"
          >
            {skill.name}
          </motion.span>
        ))}
      </div>

      {/* Responsive mobile chip cloud */}
      <div className="flex md:hidden flex-wrap gap-2.5">
        {SKILLS.map((skill) => (
          <span
            key={skill.name}
            className="font-mono-tech text-xs uppercase tracking-wider text-zinc-400 hover:text-white border border-white/[0.1] hover:border-[#FF4D2E] px-3 py-1.5 rounded-full transition-colors"
          >
            {skill.name}
          </span>
        ))}
      </div>
    </section>
  );
}
