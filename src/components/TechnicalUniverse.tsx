import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  siDocker,
  siFastapi,
  siHuggingface,
  siLangchain,
  siOpencv,
  siPython,
  siPytorch,
  siReact,
  siTensorflow,
  siThreedotjs,
} from 'simple-icons';

gsap.registerPlugin(ScrollTrigger);

const TECH_ITEMS = [
  { label: 'Python', icon: siPython, pos: [-3.4, 1.55, 1.1] as const },
  { label: 'PyTorch', icon: siPytorch, pos: [2.9, 1.7, 0.9] as const },
  { label: 'TensorFlow', icon: siTensorflow, pos: [-4.2, -0.35, -0.6] as const },
  { label: 'OpenCV', icon: siOpencv, pos: [3.9, -0.2, -0.5] as const },
  { label: 'Docker', icon: siDocker, pos: [-2.3, -1.55, 1.2] as const },
  { label: 'FastAPI', icon: siFastapi, pos: [2.2, -1.45, 1.4] as const },
  { label: 'React', icon: siReact, pos: [-1.7, 2.25, -1.6] as const },
  { label: 'Three.js', icon: siThreedotjs, pos: [1.65, 2.15, -1.8] as const },
  { label: 'HuggingFace', icon: siHuggingface, pos: [-3.2, -1.9, -2.0] as const },
  { label: 'LangChain', icon: siLangchain, pos: [3.3, -1.75, -2.1] as const },
];

function createCubeFaceTexture(label: string, svgPath: string, hex: string): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Obsidian metallic cube face
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#14151a');
    grad.addColorStop(1, '#08090c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle glowing border
    ctx.strokeStyle = 'rgba(255, 77, 46, 0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, size - 28, size - 28);

    // Simple-icons 24x24 SVG path centered
    ctx.save();
    const scale = 8.4;
    ctx.translate(size / 2 - 12 * scale, size / 2 - 14 * scale);
    ctx.scale(scale, scale);
    const p2d = new Path2D(svgPath);
    ctx.fillStyle = `#${hex === '000000' || hex === '181717' ? 'ffffff' : hex}`;
    ctx.fill(p2d);
    ctx.restore();

    // Label at bottom
    ctx.fillStyle = '#f4f4f6';
    ctx.font = '600 34px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, size / 2, size - 54);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Stage 2a: THE TECHNICAL UNIVERSE
 * Three.js + UnrealBloomPass pinned 3D stage with back-view silhouette,
 * 10 rounded tech cubes (simple-icons), glowing neon red CatmullRom TubeGeometry,
 * floating particles, and scroll-driven camera dolly.
 */
export function TechnicalUniverse() {
  const wrapperRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const dollyRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const wrapper = wrapperRef.current;
    const host = canvasHostRef.current;
    if (!wrapper || !host) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.055);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 80);
    camera.position.set(0, 0.25, 9.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.72,
      0.55,
      0.25,
    );
    composer.addPass(bloom);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const redBack = new THREE.PointLight(0xff4d2e, 42, 22, 1.4);
    redBack.position.set(0, 0.6, -2.5);
    scene.add(redBack);
    const frontRim = new THREE.DirectionalLight(0xffffff, 1.1);
    frontRim.position.set(3, 5, 6);
    scene.add(frontRim);

    // Concentric glowing floor rings
    const floorGroup = new THREE.Group();
    floorGroup.position.set(0, -2.15, 0);
    [1.35, 2.2, 3.1, 4.2].forEach((r, idx) => {
      const rg = new THREE.RingGeometry(r, r + 0.025, 96);
      const rm = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xff4d2e : 0xffffff,
        transparent: true,
        opacity: idx === 0 ? 0.85 : 0.28,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(rg, rm);
      ring.rotation.x = -Math.PI / 2;
      floorGroup.add(ring);
    });
    scene.add(floorGroup);

    // Centered back-view silhouette cutout
    const texLoader = new THREE.TextureLoader();
    const backTex = texLoader.load(`${import.meta.env.BASE_URL}assets/back-view.png`);
    backTex.colorSpace = THREE.SRGBColorSpace;
    const figGeo = new THREE.PlaneGeometry(2.1, 3.85);
    const figMat = new THREE.MeshBasicMaterial({
      map: backTex,
      transparent: true,
      alphaTest: 0.05,
    });
    const figMesh = new THREE.Mesh(figGeo, figMat);
    figMesh.position.set(0, -0.35, 0.2);
    scene.add(figMesh);

    // 10 Floating Rounded Tech Cubes
    const cubeGeo = new RoundedBoxGeometry(1.08, 1.08, 1.08, 3, 0.14);
    const darkSideMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c10,
      metalness: 0.82,
      roughness: 0.25,
      emissive: 0x2a0904,
      emissiveIntensity: 0.35,
    });

    const cubes: {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
      rotSpeed: [number, number];
      tex: THREE.CanvasTexture;
    }[] = [];

    TECH_ITEMS.forEach((item, idx) => {
      const faceTex = createCubeFaceTexture(item.label, item.icon.path, item.icon.hex);
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        metalness: 0.35,
        roughness: 0.3,
        emissive: 0x111116,
        emissiveIntensity: 0.4,
      });
      const mats = [
        darkSideMat,
        darkSideMat,
        darkSideMat,
        darkSideMat,
        faceMat,
        faceMat,
      ];
      const mesh = new THREE.Mesh(cubeGeo, mats);
      mesh.position.set(item.pos[0], item.pos[1], item.pos[2]);
      mesh.rotation.set((idx % 3) * 0.18 - 0.15, (idx % 2 === 0 ? 1 : -1) * 0.35, 0);
      scene.add(mesh);
      cubes.push({
        mesh,
        basePos: new THREE.Vector3(item.pos[0], item.pos[1], item.pos[2]),
        phase: idx * 0.85,
        rotSpeed: [0.22 + (idx % 3) * 0.08, 0.28 + (idx % 4) * 0.06],
        tex: faceTex,
      });
    });

    // Glowing Neon Red TubeGeometry snaking between the cubes
    const curvePts = [
      new THREE.Vector3(-4.8, 0.2, -1.4),
      new THREE.Vector3(-3.4, 1.5, 0.8),
      new THREE.Vector3(-1.5, 0.3, -0.7),
      new THREE.Vector3(0.0, 0.9, -1.1),
      new THREE.Vector3(1.8, -0.2, 0.6),
      new THREE.Vector3(3.1, 1.55, 0.6),
      new THREE.Vector3(4.9, -0.4, -1.2),
    ];
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const tubeGeo = new THREE.TubeGeometry(curve, 140, 0.032, 12, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xff4d2e,
      emissive: 0xff4d2e,
      emissiveIntensity: 2.6,
      roughness: 0.2,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(tubeMesh);

    // Floating red & white particles
    const pCount = 360;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      const isRed = i % 3 === 0;
      pCol[i * 3] = 1.0;
      pCol[i * 3 + 1] = isRed ? 0.3 : 1.0;
      pCol[i * 3 + 2] = isRed ? 0.18 : 1.0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse + ScrollTrigger dolly
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const stCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          dollyRef.current = self.progress;
        },
      });
    }, wrapper);

    const onResize = () => {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(wrapper);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();
      cx += (mx - cx) * 0.05;
      cy += (my - cy) * 0.05;

      const d = dollyRef.current;
      camera.position.z = 9.4 - d * 2.7;
      camera.position.x = cx * 0.55;
      camera.position.y = 0.25 - cy * 0.3 + d * 0.25;
      camera.lookAt(0, 0.1, 0);

      cubes.forEach((c) => {
        c.mesh.position.y = c.basePos.y + Math.sin(t * 0.9 + c.phase) * 0.22;
        c.mesh.rotation.y = Math.sin(t * c.rotSpeed[1] + c.phase) * 0.45 + cx * 0.18;
        c.mesh.rotation.x = Math.cos(t * c.rotSpeed[0] + c.phase) * 0.24 + cy * 0.12;
      });

      particles.rotation.y = t * 0.035;
      floorGroup.rotation.y = t * 0.08;
      composer.render();
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      stCtx.revert();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      cubeGeo.dispose();
      darkSideMat.dispose();
      cubes.forEach((c) => {
        c.tex.dispose();
        (c.mesh.material as THREE.Material[]).forEach((m) => m.dispose());
      });
      tubeGeo.dispose();
      tubeMat.dispose();
      figGeo.dispose();
      figMat.dispose();
      backTex.dispose();
      pGeo.dispose();
      pMat.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [isMobile]);

  return (
    <section
      id="services"
      ref={wrapperRef}
      className="relative z-10 border-t border-white/[0.08] bg-[#050505]"
    >
      {isMobile ? (
        /* Simplified mobile horizontal card slider */
        <div className="px-6 py-20 space-y-8">
          <div className="space-y-2">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#FF4D2E]">
              03 · STACK CONSTELLATION
            </div>
            <h2 className="chrome-text text-3xl font-black uppercase tracking-[-0.03em]">
              THE TECHNICAL UNIVERSE
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {TECH_ITEMS.map((item) => (
              <div
                key={item.label}
                className="shrink-0 w-40 h-44 rounded-2xl border border-white/[0.12] bg-[#0b0c10] p-5 flex flex-col items-center justify-center gap-3 shadow-[0_0_24px_rgba(255,77,46,0.12)]"
              >
                <svg viewBox="0 0 24 24" className="w-10 h-10 fill-white">
                  <path d={item.icon.path} />
                </svg>
                <span className="font-mono-tech text-xs uppercase tracking-wider text-zinc-200">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Desktop Pinned 3D Stage */
        <div className="relative h-[170vh]">
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <div ref={canvasHostRef} className="absolute inset-0 w-full h-full" />

            {/* Editorial Chrome Title & Micro-Annotations */}
            <div className="pointer-events-none relative z-10 h-full max-w-[1440px] mx-auto px-8 py-24 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-6">
                <div className="space-y-2">
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D2E]">
                    03 · STACK CONSTELLATION
                  </div>
                  <h2 className="chrome-text text-[clamp(2.2rem,5vw,4.4rem)] font-black uppercase tracking-[-0.04em] leading-[0.94]">
                    THE TECHNICAL UNIVERSE
                  </h2>
                </div>

                <div className="hidden lg:block text-right font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-400 leading-relaxed">
                  <div>IDEAS</div>
                  <div>ARCHITECT</div>
                  <div>SHIP</div>
                  <div className="text-[#FF4D2E]">REPEAT</div>
                </div>
              </div>

              <div className="flex items-end justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                <span>AI ARCHITECT · CORE TOOLING</span>
                <span>SCROLL TO DOLLY IN</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
