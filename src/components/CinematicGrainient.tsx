import { useEffect, useRef } from 'react';

export interface CinematicGrainientProps {
  colors?: string[];
  speed?: number;
  flow?: number;
  scale?: number;
  softness?: number;
  silk?: number;
  grainAmount?: number;
  grainSize?: number;
  contrast?: number;
  saturation?: number;
  interactive?: boolean;
  scrollProgress?: number;
  className?: string;
}

type Sample = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  grow: number;
  done: boolean;
};

type Spin = { x: number; y: number; age: number; direction: number };

type Program = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

const MAX_COLORS = 8;
const MAX_STIRS = 24;
const MAX_TWIRLS = 4;
const STIR_LIFE = 1.3;
const STIR_STEP = 0.06;
const TWIRL_LIFE = 2.6;
const INTRO_SECONDS = 1.4;
const LIFT = 0.16;

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/**
 * Two-pass WebGL2 OKLab domain-warped gradient + luma-weighted analog film grain.
 * Adapted from DavidHDev/react-bits Grainient & patriciogonzalezvivo/lygia fBm patterns.
 */
const FIELD = `#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[8];
uniform int uCount;
uniform vec2 uDir;
uniform float uExtent;
uniform float uBands;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir[24];
uniform float uStirWeight[24];
uniform vec4 uTwirl[4];
uniform vec2 uSeed;
uniform float uContrast;
uniform float uSaturation;
uniform float uSettle;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}

vec2 warp(vec2 p) {
  vec2 q = p / uScale;
  q += vec2(-uDir.y, uDir.x) * uTime * 0.42;
  return p + drift(q + uSeed, uTime) * uFlow * uScale * uSettle;
}

float coord(vec2 p) {
  vec2 w = warp(p);
  return dot(w, uDir) / uExtent + 0.5;
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  for (int i = 0; i < 24; i++) {
    float w = uStirWeight[i];
    if (w <= 0.0) continue;
    vec2 d = p - uStir[i].xy;
    p -= uStir[i].zw * w * exp(-dot(d, d) / 0.055);
  }
  for (int i = 0; i < 4; i++) {
    float angle = uTwirl[i].z;
    if (angle == 0.0) continue;
    vec2 d = p - uTwirl[i].xy;
    float a = angle * exp(-dot(d, d) / (uTwirl[i].w * uTwirl[i].w));
    float c = cos(a);
    float s = sin(a);
    p = uTwirl[i].xy + mat2(c, -s, s, c) * d;
  }
  float raw = coord(p);
  float s = clamp(raw, 0.0, 1.0);
  float scaled = s * float(uCount - 1);
  int index = int(min(floor(scaled), float(uCount - 2)));
  float f = scaled - float(index);
  float edge = max(uSoftness * 0.5, fwidth(scaled) * 0.75);
  float shaped = smoothstep(0.5 - edge, 0.5 + edge, f);
  vec3 from = uRamp[0];
  vec3 to = uRamp[1];
  for (int i = 0; i < 7; i++) {
    if (i == index) {
      from = uRamp[i];
      to = uRamp[i + 1];
    }
  }
  vec3 lab = mix(from, to, shaped);
  if (uSilk > 0.0) {
    vec2 grad = vec2(coord(p + vec2(0.004, 0.0)) - raw, coord(p + vec2(0.0, 0.004)) - raw) / 0.004;
    vec2 slope = grad * sin(3.14159265 * clamp(raw, 0.0, 1.0) * uBands) * uSilk * 4.0;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 light = normalize(vec3(-uDir.y, uDir.x, 1.2));
    float diffuse = dot(normal, light) - light.z;
    lab = uRamp[0] + (lab - uRamp[0]) * (1.0 + (diffuse * 0.35 + max(diffuse, 0.0) * diffuse * 0.6) * uSilk);
  }
  lab = mix(uRamp[0], lab, smoothstep(0.0, 1.0, uReveal * 1.5 - length(vUv - 0.5) * 0.6));
  lab.x = (lab.x - 0.5) * uContrast + 0.5;
  lab.yz *= uSaturation;

  vec3 rgb = encode(labToRgb(lab));
  float vig = smoothstep(1.35, 0.3, length(p * vec2(0.8, 1.0)));
  rgb *= mix(0.55, 1.0, vig);
  outColor = vec4(rgb, 1.0);
}`;

const COMPOSITE = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform float uGrain;
uniform float uGrainSize;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float clump(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec3 color = texture(uField, vUv).rgb;
  vec2 pixel = gl_FragCoord.xy + uFrame * vec2(17.0, 59.0);
  float fine = hash(pixel) + hash(pixel + 7.13) - 1.0;
  float coarse = (clump(pixel / max(uGrainSize, 1.0)) - 0.5) * 2.0;
  float grain = mix(fine, coarse, clamp(uGrainSize - 1.0, 0.0, 1.0) * 0.8);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += grain * uGrain * (0.45 + 2.2 * luma * (1.0 - luma));
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

const hexToRgb = (hex: string): [number, number, number] => {
  const c = hex.replace('#', '');
  const f = c.length === 3 ? c.replace(/./g, (d) => d + d) : c;
  const n = parseInt(f, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const toLab = ([r, g, b]: [number, number, number]): [number, number, number] => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const compile = (gl: WebGL2RenderingContext, type: number, src: string) => {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
};

const link = (gl: WebGL2RenderingContext, frag: string): Program | null => {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  const uniforms: Program['uniforms'] = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) uniforms[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(prog, info.name);
  }
  return { program: prog, uniforms };
};

export function CinematicGrainient({
  colors = ['#09090c', '#180c08', '#421506', '#ff4d00', '#f2efe9'],
  speed = 0.85,
  flow = 0.78,
  scale = 1.15,
  softness = 1.0,
  silk = 0.45,
  grainAmount = 0.05,
  grainSize = 1.3,
  contrast = 1.08,
  saturation = 1.05,
  interactive = true,
  className = '',
}: CinematicGrainientProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({
    colors,
    speed,
    flow,
    scale,
    softness,
    silk,
    grainAmount,
    grainSize,
    contrast,
    saturation,
    interactive,
  });

  propsRef.current = {
    colors,
    speed,
    flow,
    scale,
    softness,
    silk,
    grainAmount,
    grainSize,
    contrast,
    saturation,
    interactive,
  };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const field = link(gl, FIELD);
    const composite = link(gl, COMPOSITE);
    const vao = gl.createVertexArray();
    const fbo = gl.createFramebuffer();
    const tex = gl.createTexture();
    if (!field || !composite || !vao || !fbo || !tex) return;

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    let width = 1;
    let height = 1;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const stirs: Sample[] = [];
    const twirls: Spin[] = [];
    let pointer: { x: number; y: number } | null = null;
    let sinceStir = STIR_STEP;
    let spinDir = 1;

    const toLocal = (cx: number, cy: number) => {
      const rect = host.getBoundingClientRect();
      const aspect = rect.width / Math.max(1, rect.height);
      return {
        x: ((cx - rect.left) / Math.max(1, rect.width) - 0.5) * aspect,
        y: (0.5 - (cy - rect.top) / Math.max(1, rect.height)),
      };
    };

    const onMove = (e: MouseEvent) => {
      if (!propsRef.current.interactive || reducedMotion) return;
      const pos = toLocal(e.clientX, e.clientY);
      if (pointer) {
        const vx = clamp((pos.x - pointer.x) * 3.5, -1, 1);
        const vy = clamp((pos.y - pointer.y) * 3.5, -1, 1);
        if (sinceStir >= STIR_STEP && (vx * vx + vy * vy) > 0.0002) {
          stirs.push({ x: pos.x, y: pos.y, vx, vy, age: 0, grow: 0, done: false });
          if (stirs.length > MAX_STIRS) stirs.shift();
          sinceStir = 0;
        }
      }
      pointer = pos;
    };

    const onDown = (e: MouseEvent) => {
      if (!propsRef.current.interactive || reducedMotion) return;
      const pos = toLocal(e.clientX, e.clientY);
      spinDir *= -1;
      twirls.push({ x: pos.x, y: pos.y, age: 0, direction: spinDir });
      if (twirls.length > MAX_TWIRLS) twirls.shift();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });

    const stirVec = new Float32Array(MAX_STIRS * 4);
    const stirW = new Float32Array(MAX_STIRS);
    const twirlVec = new Float32Array(MAX_TWIRLS * 4);
    const rampVec = new Float32Array(MAX_COLORS * 3);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let frame = 0;
    let visible = true;

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reducedMotion) {
        elapsed += dt;
        frame += 1;
      }
      sinceStir += dt;

      for (let i = stirs.length - 1; i >= 0; i--) {
        const s = stirs[i];
        s.age += dt;
        s.grow = Math.min(1, s.age / 0.14);
        if (s.age >= STIR_LIFE) stirs.splice(i, 1);
      }
      for (let i = twirls.length - 1; i >= 0; i--) {
        twirls[i].age += dt;
        if (twirls[i].age >= TWIRL_LIFE) twirls.splice(i, 1);
      }

      stirVec.fill(0);
      stirW.fill(0);
      for (let i = 0; i < stirs.length; i++) {
        const s = stirs[i];
        const fade = Math.max(0, 1 - s.age / STIR_LIFE);
        stirVec[i * 4] = s.x;
        stirVec[i * 4 + 1] = s.y;
        stirVec[i * 4 + 2] = s.vx;
        stirVec[i * 4 + 3] = s.vy;
        stirW[i] = s.grow * fade * fade * 0.24;
      }

      twirlVec.fill(0);
      for (let i = 0; i < twirls.length; i++) {
        const tw = twirls[i];
        const p = tw.age / TWIRL_LIFE;
        const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - p);
        twirlVec[i * 4] = tw.x;
        twirlVec[i * 4 + 1] = tw.y;
        twirlVec[i * 4 + 2] = tw.direction * env * 1.6;
        twirlVec[i * 4 + 3] = 0.24;
      }

      const cur = propsRef.current;
      const list = cur.colors.slice(0, MAX_COLORS);
      for (let i = 0; i < list.length; i++) {
        const [L, a, b] = toLab(hexToRgb(list[i]));
        rampVec[i * 3] = L;
        rampVec[i * 3 + 1] = a;
        rampVec[i * 3 + 2] = b;
      }

      const rad = (52 * Math.PI) / 180;
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      const aspect = width / Math.max(1, height);
      const extent = Math.abs(dx) * aspect + Math.abs(dy);
      const introProgress = Math.min(1, (elapsed + 0.4) / INTRO_SECONDS);
      const scrollPhase = (window.scrollY || 0) * 0.00055;

      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, width, height);
      gl.useProgram(field.program);
      gl.uniform1f(field.uniforms.uAspect, aspect);
      gl.uniform1f(field.uniforms.uTime, elapsed * cur.speed * 0.22 + scrollPhase);
      gl.uniform3fv(field.uniforms.uRamp, rampVec);
      gl.uniform1i(field.uniforms.uCount, list.length);
      gl.uniform2f(field.uniforms.uDir, dx, dy);
      gl.uniform1f(field.uniforms.uExtent, extent);
      gl.uniform1f(field.uniforms.uBands, 1.0);
      gl.uniform1f(field.uniforms.uSoftness, cur.softness);
      gl.uniform1f(field.uniforms.uFlow, cur.flow);
      gl.uniform1f(field.uniforms.uScale, cur.scale);
      gl.uniform1f(field.uniforms.uSilk, cur.silk);
      gl.uniform4fv(field.uniforms.uStir, stirVec);
      gl.uniform1fv(field.uniforms.uStirWeight, stirW);
      gl.uniform4fv(field.uniforms.uTwirl, twirlVec);
      gl.uniform2f(field.uniforms.uSeed, 3.17, 7.91);
      gl.uniform1f(field.uniforms.uContrast, cur.contrast);
      gl.uniform1f(field.uniforms.uSaturation, cur.saturation);
      gl.uniform1f(field.uniforms.uSettle, LIFT + (1 - LIFT) * introProgress);
      gl.uniform1f(field.uniforms.uReveal, introProgress);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(composite.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(composite.uniforms.uField, 0);
      gl.uniform1f(composite.uniforms.uGrain, cur.grainAmount);
      gl.uniform1f(composite.uniforms.uGrainSize, cur.grainSize);
      gl.uniform1f(composite.uniforms.uFrame, frame % 240);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(field.program);
      gl.deleteProgram(composite.program);
    };
  }, []);

  return (
    <div ref={hostRef} className={`pointer-events-none ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
