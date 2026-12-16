import { ChromeText } from './ChromeText';

const FAQS = [
  {
    q: 'What kind of AI systems do you specialize in?',
    a: 'End-to-end applied ML pipelines: fact-checked NLP summarization, real-time computer vision & INT8 edge profiling, zero-leak forecasting, and cloud/security anomaly detection backed by FastAPI and Three.js.',
  },
  {
    q: 'Can I inspect the architecture and test your projects?',
    a: 'Yes. Every project in Featured Engineering links directly to its GitHub directory and live local/app endpoint so you can test datasets, 3D views, and benchmarks firsthand.',
  },
  {
    q: 'Are you open for AI/ML internships or engineering collaborations?',
    a: 'Yes — I am currently a 3rd Year AI & ML student at Saveetha School of Engineering (Chennai) and available for AI engineering internships, research sprints, and full-stack ML builds.',
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      className="relative z-10 px-6 sm:px-10 py-20 max-w-[1380px] mx-auto"
    >
      <div className="cinema-reveal grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-2">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF4D2E]">
            06 · FAQ
          </div>
          <div className="overflow-hidden">
            <h2 className="split-heading text-3xl sm:text-5xl font-black tracking-[-0.03em]">
              <ChromeText text="Quick Answers" />
            </h2>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-6 space-y-2 hover:border-[#FF4D2E]/50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-white">{item.q}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
