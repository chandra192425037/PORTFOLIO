import type { EngineeringProject } from '../data/projects';

export type LutId =
  | 'obsidian-ember'
  | 'higgsfield-studio'
  | 'anamorphic-teal'
  | 'silver-halide';

export type CameraStockId =
  | '35mm-editorial'
  | '70mm-imax'
  | '16mm-halation'
  | '8k-obsidian';

export interface CinemaLutPreset {
  id: LutId;
  name: string;
  tag: string;
  inspiration: string;
  bg: string;
  surface: string;
  surfaceElevated: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  accentGlow: string;
  rayColor: string;
  shaderColors: [string, string, string, string, string];
}

export interface CameraOpticalPreset {
  id: CameraStockId;
  name: string;
  cameraSpec: string;
  lensSpec: string;
  focalMm: 24 | 35 | 50 | 85;
  aperture: 'f/1.4' | 'f/2.0' | 'f/4.0';
  grainAmount: number;
  grainSize: number;
  raySpread: number;
  rayGlow: number;
  silk: number;
  letterbox: boolean;
}

/**
 * Perceptual sRGB -> OKLab helpers (adapted from culori & Grainient OKLab color math).
 */
const toLinear = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

export function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbUnit(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export const CINEMA_LUTS: CinemaLutPreset[] = [
  {
    id: 'obsidian-ember',
    name: 'Obsidian Ember',
    tag: 'LUT 01',
    inspiration: 'Signature Vermilion + Warm Bone',
    bg: '#0b0b0d',
    surface: '#111115',
    surfaceElevated: '#17171d',
    ink: '#f2efe9',
    muted: '#9b968e',
    accent: '#ff4d00',
    accentInk: '#0b0b0d',
    accentGlow: 'rgba(255, 77, 0, 0.26)',
    rayColor: '#ff6a2b',
    shaderColors: ['#09090c', '#180c08', '#421506', '#ff4d00', '#f2efe9'],
  },
  {
    id: 'higgsfield-studio',
    name: 'Higgsfield Lime',
    tag: 'LUT 02',
    inspiration: 'OpenHiggsfield Studio Dark + #d1fe17',
    bg: '#0a0a0b',
    surface: '#101112',
    surfaceElevated: '#1a1d1f',
    ink: '#edefef',
    muted: '#878e90',
    accent: '#d1fe17',
    accentInk: '#141a02',
    accentGlow: 'rgba(209, 254, 23, 0.22)',
    rayColor: '#d1fe17',
    shaderColors: ['#090a0b', '#101412', '#1d2814', '#8fb814', '#d1fe17'],
  },
  {
    id: 'anamorphic-teal',
    name: 'Anamorphic Teal',
    tag: 'LUT 03',
    inspiration: 'Cinema Cyan-Amber Split Tone',
    bg: '#070a0e',
    surface: '#0d131a',
    surfaceElevated: '#141d27',
    ink: '#eef5f8',
    muted: '#8aa0ad',
    accent: '#22d3ee',
    accentInk: '#061318',
    accentGlow: 'rgba(34, 211, 238, 0.24)',
    rayColor: '#38bdf8',
    shaderColors: ['#06090d', '#0b1822', '#103447', '#22d3ee', '#fbbf24'],
  },
  {
    id: 'silver-halide',
    name: 'Silver Halide',
    tag: 'LUT 04',
    inspiration: '35mm Kodak Double-X Monochrome',
    bg: '#09090b',
    surface: '#111114',
    surfaceElevated: '#1b1b20',
    ink: '#f4f4f5',
    muted: '#9ca3af',
    accent: '#e4e4e7',
    accentInk: '#09090b',
    accentGlow: 'rgba(244, 244, 245, 0.18)',
    rayColor: '#e4e4e7',
    shaderColors: ['#070709', '#121216', '#27272e', '#52525b', '#e4e4e7'],
  },
];

/**
 * Camera bodies & lens specs mapped from Anil-matcha/Open-Generative-AI CinemaStudio.jsx
 * and wide-trace/open-higgsfield DoP presets.
 */
export const CAMERA_OPTICS: CameraOpticalPreset[] = [
  {
    id: '35mm-editorial',
    name: 'Full-Frame Cine',
    cameraSpec: 'Full-Frame Cine Digital',
    lensSpec: 'Warm Cinema Prime',
    focalMm: 35,
    aperture: 'f/2.0',
    grainAmount: 0.045,
    grainSize: 1.25,
    raySpread: 0.58,
    rayGlow: 0.55,
    silk: 0.42,
    letterbox: false,
  },
  {
    id: '70mm-imax',
    name: '70mm Scope',
    cameraSpec: 'Grand Format 70mm Film',
    lensSpec: 'Compact Anamorphic',
    focalMm: 24,
    aperture: 'f/1.4',
    grainAmount: 0.075,
    grainSize: 1.55,
    raySpread: 0.82,
    rayGlow: 0.72,
    silk: 0.58,
    letterbox: true,
  },
  {
    id: '16mm-halation',
    name: '16mm Halation',
    cameraSpec: 'Classic 16mm Film',
    lensSpec: 'Halation Diffusion',
    focalMm: 50,
    aperture: 'f/1.4',
    grainAmount: 0.11,
    grainSize: 2.1,
    raySpread: 0.72,
    rayGlow: 0.85,
    silk: 0.32,
    letterbox: false,
  },
  {
    id: '8k-obsidian',
    name: 'Modular 8K',
    cameraSpec: 'Modular 8K Digital',
    lensSpec: 'Clinical Sharp Prime',
    focalMm: 85,
    aperture: 'f/4.0',
    grainAmount: 0.022,
    grainSize: 1.0,
    raySpread: 0.36,
    rayGlow: 0.4,
    silk: 0.52,
    letterbox: false,
  },
];

export function applyCinemaLutToDocument(lut: CinemaLutPreset): void {
  const root = document.documentElement;
  root.style.setProperty('--bg', lut.bg);
  root.style.setProperty('--surface', lut.surface);
  root.style.setProperty('--surface-elevated', lut.surfaceElevated);
  root.style.setProperty('--ink', lut.ink);
  root.style.setProperty('--muted', lut.muted);
  root.style.setProperty('--accent', lut.accent);
  root.style.setProperty('--accent-ink', lut.accentInk);
  root.style.setProperty('--accent-glow', lut.accentGlow);
}

/**
 * Generates an Open-Higgsfield / Open-Generative-AI Cinema Studio shot prompt
 * tailored to each engineering project and current camera/LUT rig.
 */
export function buildCinemaPrompt(
  project: EngineeringProject,
  optics: CameraOpticalPreset,
  lut: CinemaLutPreset,
): string {
  const focalDesc =
    optics.focalMm <= 24
      ? 'wide-angle dynamic perspective'
      : optics.focalMm <= 35
        ? 'natural cinematic perspective'
        : optics.focalMm <= 50
          ? 'standard editorial perspective'
          : 'compressed telephoto perspective';

  const dofDesc =
    optics.aperture === 'f/1.4'
      ? 'shallow depth of field, creamy anamorphic bokeh'
      : optics.aperture === 'f/2.0'
        ? 'cinematic subject isolation, subtle optical falloff'
        : 'deep focus architectural clarity';

  return `${project.title} (${project.highlight}) — ${project.tagline}. Shot on ${optics.cameraSpec}, ${optics.lensSpec}, ${optics.focalMm}mm ${focalDesc}, ${optics.aperture} ${dofDesc}. Color graded in ${lut.name} (${lut.inspiration}), volumetric rim lighting, slow dolly-in camera movement, tactile analog film grain. Pipeline visualization: ${project.pipeline}.`;
}
