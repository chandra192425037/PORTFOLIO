import { useEffect, useRef } from 'react';

export interface VolumetricLightRaysProps {
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  rayDensity?: number;
  glow?: number;
  haze?: number;
  intensity?: number;
  opacity?: number;
  className?: string;
}

type Program = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

const MAX_PULSES = 4;

const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

/**
 * Volumetric Anamorphic Light Rays Shader (adapted from DavidHDev/react-bits LightRays).
 */
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uSource;
uniform vec2 uAim;
uniform float uReach;
uniform vec3 uColor;
uniform float uSpread;
uniform float uLength;
uniform float uFade;
uniform float uDensity;
uniform float uGlow;
uniform float uHaze;
uniform float uIntensity;
uniform vec4 uPulses[4];
uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x),
    w.y
  );
}

float shape(float strength, float width) {
  float edge = max(0.32, width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), 0.35);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float slope = fwidth(cosAngle);
  float depth = distance / max(uReach, 1.0);

  float source = exp(-depth * depth * 8.5) * 0.85 + exp(-depth * 3.0) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.65, cosAngle);
  float spread = pow(max(cosAngle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.45, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;

  if ((envelope * 1.6 + glowLight) * uIntensity < 0.0015) {
    fragColor = vec4(0.0);
    return;
  }

  float phaseA = cosAngle * 34.0 * uDensity + uTime * 1.1;
  float phaseB = -cosAngle * 19.0 * uDensity + uTime * 0.9;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float widthA = abs(0.15 * 34.0 * cos(phaseA) + 0.2 * 19.0 * sin(phaseB)) * uDensity * slope;
  float rayLight = envelope * 0.72 * shape(strengthA, widthA);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.4 - uTime * 0.09);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.3 + 1.15 * fog, uHaze);
  }

  float boost = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (depth - wave.x) / wave.y;
    boost += wave.z * exp(-x * x);
  }

  float light = (rayLight * (1.0 + boost) + glowLight) * uIntensity;
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  vec3 shown = clamp(uColor * level, 0.0, 1.0) * level;
  fragColor = vec4(shown * uOpacity, level * uOpacity);
}`;

const hexToUnit = (hex: string): [number, number, number] => {
  const c = hex.replace('#', '');
  const f = c.length === 3 ? c.replace(/./g, (d) => d + d) : c;
  const n = parseInt(f, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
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

const link = (gl: WebGL2RenderingContext): Program | null => {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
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

export function VolumetricLightRays({
  raysColor = '#ff6a2b',
  raysSpeed = 0.8,
  lightSpread = 0.58,
  rayLength = 2.6,
  rayDensity = 1.15,
  glow = 0.55,
  haze = 0.35,
  intensity = 0.85,
  opacity = 0.52,
  className = '',
}: VolumetricLightRaysProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    rayDensity,
    glow,
    haze,
    intensity,
    opacity,
  });

  propsRef.current = {
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    rayDensity,
    glow,
    haze,
    intensity,
    opacity,
  };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
    });
    if (!gl) return;

    const prog = link(gl);
    const vao = gl.createVertexArray();
    if (!prog || !vao) return;

    let w = 1;
    let h = 1;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let targetMx = 0.72;
    let targetMy = 0.35;
    let mx = 0.72;
    let my = 0.35;
    const pulses: { age: number; life: number }[] = [];

    const onMove = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      targetMx = (e.clientX - rect.left) / Math.max(1, rect.width);
      targetMy = (e.clientY - rect.top) / Math.max(1, rect.height);
    };

    const onClick = () => {
      if (reducedMotion) return;
      pulses.push({ age: 0, life: 1.4 });
      if (pulses.length > MAX_PULSES) pulses.shift();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onClick, { passive: true });

    const pulseArr = new Float32Array(MAX_PULSES * 4);
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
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
      if (!reducedMotion) elapsed += dt;

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age >= pulses[i].life) pulses.splice(i, 1);
      }
      pulseArr.fill(0);
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i].age / pulses[i].life;
        pulseArr[i * 4] = p * 1.4;
        pulseArr[i * 4 + 1] = 0.14;
        pulseArr[i * 4 + 2] = (1 - p) * 0.7;
      }

      const cur = propsRef.current;
      const sx = w * 0.72;
      const sy = -h * 0.18;
      const aimX = mx * w - sx;
      const aimY = Math.max(h * 0.35, my * h) - sy;
      const len = Math.hypot(aimX, aimY) || 1;
      const [cr, cg, cb] = hexToUnit(cur.raysColor);

      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog.program);
      gl.bindVertexArray(vao);
      gl.uniform2f(prog.uniforms.uResolution, w, h);
      gl.uniform1f(prog.uniforms.uTime, elapsed * cur.raysSpeed);
      gl.uniform2f(prog.uniforms.uSource, sx, sy);
      gl.uniform2f(prog.uniforms.uAim, aimX / len, aimY / len);
      gl.uniform1f(prog.uniforms.uReach, Math.hypot(w, h));
      gl.uniform3f(prog.uniforms.uColor, cr, cg, cb);
      gl.uniform1f(prog.uniforms.uSpread, cur.lightSpread);
      gl.uniform1f(prog.uniforms.uLength, cur.rayLength);
      gl.uniform1f(prog.uniforms.uFade, 1.0);
      gl.uniform1f(prog.uniforms.uDensity, cur.rayDensity);
      gl.uniform1f(prog.uniforms.uGlow, cur.glow);
      gl.uniform1f(prog.uniforms.uHaze, cur.haze);
      gl.uniform1f(prog.uniforms.uIntensity, cur.intensity);
      gl.uniform4fv(prog.uniforms.uPulses, pulseArr);
      gl.uniform1f(prog.uniforms.uOpacity, cur.opacity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onClick);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog.program);
    };
  }, []);

  return (
    <div ref={hostRef} className={`pointer-events-none ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
