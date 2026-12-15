import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Aperture,
  Check,
  Clapperboard,
  Copy,
  Film,
  Palette,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { EngineeringProject } from '../data/projects';
import {
  buildCinemaPrompt,
  CAMERA_OPTICS,
  CINEMA_LUTS,
  type CameraOpticalPreset,
  type CameraStockId,
  type CinemaLutPreset,
  type LutId,
} from '../utils/cinematicColor';

type DockTab = 'optics' | 'lut' | 'prompt';

/**
 * Floating Director's Studio Dock inspired by wide-trace/open-higgsfield's Composer
 * and Anil-matcha/Open-Generative-AI's CinemaStudio & Open-AI-Design-Agent.
 */
export function CinemaDirectorDock({
  activeLut,
  activeOptics,
  grainMultiplier,
  raysEnabled,
  projects,
  onSelectLut,
  onSelectOptics,
  onChangeGrain,
  onToggleRays,
}: {
  activeLut: CinemaLutPreset;
  activeOptics: CameraOpticalPreset;
  grainMultiplier: number;
  raysEnabled: boolean;
  projects: EngineeringProject[];
  onSelectLut: (id: LutId) => void;
  onSelectOptics: (id: CameraStockId) => void;
  onChangeGrain: (val: number) => void;
  onToggleRays: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<DockTab>('optics');
  const [promptProjId, setPromptProjId] = useState(projects[0]?.id ?? '');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const selectedProject =
    projects.find((p) => p.id === promptProjId) ?? projects[0];
  const generatedPrompt = selectedProject
    ? buildCinemaPrompt(selectedProject, activeOptics, activeLut)
    : '';

  const copyPrompt = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex flex-col items-center px-4 pointer-events-none">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mb-3 w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#0d0e11]/92 backdrop-blur-xl shadow-[0_20px_70px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Studio Header & Tab Rail (open-higgsfield scope rail style) */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.08] bg-[#101114]/90">
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => setTab('optics')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    tab === 'optics'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Aperture className="w-3 h-3" /> Optics &amp; Film
                </button>
                <button
                  type="button"
                  onClick={() => setTab('lut')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    tab === 'lut'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Palette className="w-3 h-3" /> Color LUTs
                </button>
                <button
                  type="button"
                  onClick={() => setTab('prompt')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    tab === 'prompt'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" /> AI Cinema Prompt
                </button>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close director studio dock"
                className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-white/[0.06] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-4">
              {tab === 'optics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {CAMERA_OPTICS.map((preset) => {
                      const active = preset.id === activeOptics.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onSelectOptics(preset.id)}
                          className={`text-left p-3 rounded-xl border transition-all ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                              : 'border-white/[0.08] bg-[var(--surface)]/70 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--accent)]">
                            <span>{preset.focalMm}MM</span>
                            <span>{preset.aperture}</span>
                          </div>
                          <div className="text-xs font-semibold text-[var(--ink)] mt-1">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-[var(--muted)] mt-0.5 truncate">
                            {preset.lensSpec}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.07] font-mono-tech text-[11px] text-[var(--muted)]">
                    <label className="flex items-center gap-3 flex-1 min-w-[180px]">
                      <span className="uppercase tracking-[0.12em] whitespace-nowrap">
                        Film Grain {Math.round(grainMultiplier * 100)}%
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.1}
                        value={grainMultiplier}
                        onChange={(e) => onChangeGrain(parseFloat(e.target.value))}
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={onToggleRays}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] uppercase tracking-[0.12em] transition-colors ${
                        raysEnabled
                          ? 'border-[var(--accent)] text-[var(--accent)] bg-white/[0.03]'
                          : 'border-white/[0.12] text-[var(--muted)]'
                      }`}
                    >
                      <Film className="w-3 h-3" />
                      Volumetric Rays: {raysEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'lut' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CINEMA_LUTS.map((lut) => {
                    const active = lut.id === activeLut.id;
                    return (
                      <button
                        key={lut.id}
                        type="button"
                        onClick={() => onSelectLut(lut.id)}
                        className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                            : 'border-white/[0.08] bg-[var(--surface)]/70 hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                            {lut.tag}
                          </div>
                          <div className="text-sm font-semibold text-[var(--ink)]">{lut.name}</div>
                          <div className="text-[11px] text-[var(--muted)]">{lut.inspiration}</div>
                        </div>
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {lut.shaderColors.slice(1).map((hex) => (
                            <span
                              key={hex}
                              style={{ backgroundColor: hex }}
                              className="w-4 h-4 rounded-full border border-black/60"
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === 'prompt' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                      Higgsfield / Open-Generative-AI Shot Recipe
                    </div>
                    <select
                      value={selectedProject?.id ?? ''}
                      onChange={(e) => setPromptProjId(e.target.value)}
                      className="bg-[#15171b] border border-white/[0.14] rounded-lg px-2.5 py-1 text-xs text-[var(--ink)] outline-none"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="font-mono-tech text-[11px] leading-relaxed text-[var(--ink)]/90 bg-[#08090b] border border-white/[0.08] rounded-xl p-3">
                    {generatedPrompt}
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-mono-tech text-[var(--muted)]">
                      Ready for OpenHiggsfield / Open-Generative-AI Cinema Studio
                    </span>
                    <button
                      type="button"
                      onClick={copyPrompt}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em]"
                    >
                      {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedPrompt ? 'Copied Shot' : 'Copy Shot Prompt'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Studio Pill Trigger */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="pointer-events-auto inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/[0.14] bg-[#0d0e11]/88 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.55)] hover:border-[var(--accent)] transition-colors font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink)]"
      >
        <Clapperboard className="w-3.5 h-3.5 text-[var(--accent)]" />
        <span className="hidden sm:inline text-[var(--muted)]">Director Rig</span>
        <span className="text-[var(--ink)]">
          {activeOptics.focalMm}mm · {activeOptics.aperture}
        </span>
        <span className="text-white/25">|</span>
        <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: activeLut.accent }}
          />
          {activeLut.name}
        </span>
        <SlidersHorizontal className="w-3 h-3 text-[var(--muted)] ml-0.5" />
      </button>
    </div>
  );
}
