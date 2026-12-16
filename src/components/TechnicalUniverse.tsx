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
  siScikitlearn,
  siTensorflow,
  siThreedotjs,
} from 'simple-icons';

gsap.registerPlugin(ScrollTrigger);

interface TechTileSpec {
  label: string;
  icon: { path: string; hex: string };
  colorOverride?: string;
  pos: readonly [number, number, number];
  scale: number;
  rotY: number;
  rotZ: number;
}

const TECH_TILES: TechTileSpec[] = [
  // 2 BIG foreground focus tiles (left & right corners, away from top-center title)
  { label: 'PyTorch', icon: siPytorch, pos: [-3.95, 0.35, 2.05], scale: 1.38, rotY: 0.2, rotZ: -0.06 },
  { label: 'TensorFlow', icon: siTensorflow, pos: [3.9, -0.1, 1.95], scale: 1.34, rotY: -0.2, rotZ: 0.07 },
  // 4 MEDIUM tiles
  { label: 'Python', icon: siPython, pos: [-2.85, -1.65, 0.95], scale: 1.04, rotY: 0.16, rotZ: 0.05 },
  { label: 'OpenCV', icon: siOpencv, pos: [2.75, 1.35, 0.55], scale: 1.0, rotY: -0.18, rotZ: -0.05 },
  { label: 'React', icon: siReact, pos: [2.95, -1.65, 0.85], scale: 1.02, rotY: -0.15, rotZ: 0.06 },
  { label: 'Docker', icon: siDocker, pos: [-3.1, 1.45, 0.4], scale: 0.98, rotY: 0.19, rotZ: -0.08 },
  // 5 SMALL background depth-of-field tiles (carefully kept away from top-center heading!)
  { label: 'FastAPI', icon: siFastapi, pos: [-4.75, -0.75, -1.35], scale: 0.72, rotY: 0.22, rotZ: 0.08 },
  { label: 'Three.js', icon: siThreedotjs, colorOverride: 'ffffff', pos: [4.75, 0.85, -1.4], scale: 0.72, rotY: -0.21, rotZ: -0.07 },
  { label: 'HuggingFace', icon: siHuggingface, pos: [-1.7, -2.05, -1.55], scale: 0.74, rotY: 0.12, rotZ: -0.04 },
  { label: 'LangChain', icon: siLangchain, colorOverride: '2dd4bf', pos: [1.75, -2.05, -1.65], scale: 0.74, rotY: -0.14, rotZ: 0.05 },
  { label: 'scikit-learn', icon: siScikitlearn, pos: [4.65, -1.35, -1.75], scale: 0.68, rotY: -0.18, rotZ: 0.09 },
];

function createGlossyGlassTileTexture(
  label: string,
  svgPath: string,
  brandHex: string,
  depthDarken: number,
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Dark glass slate #121018 -> #09070d
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#181422');
    bg.addColorStop(1, '#0b0910');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle top-left specular glass reflection sweep
    const spec = ctx.createLinearGradient(0, 0, size * 0.72, size * 0.72);
    spec.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    spec.addColorStop(0.45, 'rgba(255, 154, 122, 0.04)');
    spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, size, size);

    // 1px bright glass rim highlight (#ffffff22 -> scaled for 512 canvas)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    // Centered full brand-color SVG path (simple-icons)
    ctx.save();
    const scale = 8.6;
    ctx.translate(size / 2 - 12 * scale, size / 2 - 14.5 * scale);
    ctx.scale(scale, scale);
    const p2d = new Path2D(svgPath);
    ctx.fillStyle = `#${brandHex}`;
    ctx.fill(p2d);
    ctx.restore();

    // Bold Inter 600 white label underneath
    ctx.fillStyle = '#f3e9e4';
    ctx.font = '600 34px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, size / 2, size - 52);

    // Simulated DOF darkening on far background tiles
    if (depthDarken > 0) {
      ctx.fillStyle = `rgba(5, 3, 8, ${depthDarken.toFixed(2)})`;
      ctx.fillRect(0, 0, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSoftBokehOrbTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255, 232, 222, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 217, 201, 0.85)');
    g.addColorStop(0.6, 'rgba(255, 130, 110, 0.22)');
    g.addColorStop(1, 'rgba(255, 100, 90, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Prompt 2: THE TECHNICAL UNIVERSE (exact /ref2 match)
 * - Small Cinzel serif small-caps heading centered top + Cormorant vertical right italic
 * - #050308 with plum haze radial, 11 varied glossy glass tiles with brand-color logos
 * - 18 dark broken-cube debris shards
 * - 3 thin glowing coral/pink TubeGeometry strands orbiting front & back with draw-in reveal
 * - Round soft bokeh orbs clustered lower-left & lower-right + out-of-focus bokeh orbs
 * - /assets/back-view.png centered + single subtle 1px halo ring + glossy floor reflection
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
    scene.fog = new THREE.FogExp2(0x050308, 0.068);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(0, 0.18, 9.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x050308, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      1.1,
      0.6,
      0.1,
    );
    composer.addPass(bloom);

    // Subtle coral/plum studio lighting
    scene.add(new THREE.AmbientLight(0xf3e9e4, 0.52));
    const coralCore = new THREE.PointLight(0xff6a4d, 36, 18, 1.4);
    coralCore.position.set(0, 0.25, -1.6);
    scene.add(coralCore);
    const pinkRim = new THREE.PointLight(0xff5c8a, 18, 22, 1.5);
    pinkRim.position.set(-4.5, -1.2, 2.5);
    scene.add(pinkRim);
    const topSpec = new THREE.DirectionalLight(0xfff4ee, 0.95);
    topSpec.position.set(-4, 6, 6);
    scene.add(topSpec);

    // Thin single coralhalo ring behind silhouette (25% opacity, no white floor rings)
    const haloRingGeo = new THREE.RingGeometry(1.52, 1.542, 128);
    const haloRingMat = new THREE.MeshBasicMaterial({
      color: 0xff9a7a,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const haloRing = new THREE.Mesh(haloRingGeo, haloRingMat);
    haloRing.position.set(0, -0.05, -0.45);
    scene.add(haloRing);

    // Back-view silhouette (~55% height) + soft mirrored floor reflection below
    const texLoader = new THREE.TextureLoader();
    const backTex = texLoader.load(`${import.meta.env.BASE_URL}assets/back-view.png`);
    backTex.colorSpace = THREE.SRGBColorSpace;
    const figH = 3.85;
    const figW = 1.75;
    const figMat = new THREE.MeshBasicMaterial({
      map: backTex,
      transparent: true,
      alphaTest: 0.04,
    });
    const figMesh = new THREE.Mesh(new THREE.PlaneGeometry(figW, figH), figMat);
    figMesh.position.set(0, -0.45, 0.15);
    scene.add(figMesh);

    const reflMat = new THREE.MeshBasicMaterial({
      map: backTex,
      color: 0xff9a7a,
      transparent: true,
      opacity: 0.16,
      alphaTest: 0.04,
      depthWrite: false,
    });
    const reflMesh = new THREE.Mesh(new THREE.PlaneGeometry(figW, figH * 0.45), reflMat);
    reflMesh.scale.y = -1;
    reflMesh.position.set(0, -2.98, 0.14);
    scene.add(reflMesh);

    // 11 Large Glossy Glass Tech Tiles (varied scale + depth-of-field darkening)
    const baseCubeGeo = new RoundedBoxGeometry(1.06, 1.06, 0.34, 3, 0.11);
    const glassSideMat = new THREE.MeshPhysicalMaterial({
      color: 0x121018,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.15,
      emissive: 0x1a0b12,
      emissiveIntensity: 0.25,
    });

    const tiles: {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      baseRot: [number, number];
      phase: number;
      tex: THREE.CanvasTexture;
    }[] = [];

    TECH_TILES.forEach((item, idx) => {
      const hex = item.colorOverride || item.icon.hex;
      const depthDarken = item.pos[2] < -1.0 ? 0.36 : item.pos[2] < 0.7 ? 0.12 : 0;
      const faceTex = createGlossyGlassTileTexture(item.label, item.icon.path, hex, depthDarken);
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        metalness: 0.28,
        roughness: 0.2,
        emissive: new THREE.Color(0x140d18),
        emissiveIntensity: 0.32,
      });
      const mats = [
        glassSideMat,
        glassSideMat,
        glassSideMat,
        glassSideMat,
        faceMat,
        faceMat,
      ];
      const mesh = new THREE.Mesh(baseCubeGeo, mats);
      mesh.scale.setScalar(item.scale);
      mesh.position.set(item.pos[0], item.pos[1], item.pos[2]);
      mesh.rotation.set(0.04, item.rotY, item.rotZ);
      scene.add(mesh);
      tiles.push({
        mesh,
        basePos: new THREE.Vector3(item.pos[0], item.pos[1], item.pos[2]),
        baseRot: [item.rotY, item.rotZ],
        phase: idx * 0.85,
        tex: faceTex,
      });
    });

    // 18 Tiny Dark Broken-Cube Shards Floating as Debris
    const shardGeo = new RoundedBoxGeometry(0.18, 0.18, 0.18, 1, 0.03);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x16121e,
      metalness: 0.7,
      roughness: 0.3,
      emissive: 0x3b121b,
      emissiveIntensity: 0.35,
    });
    const shards: { mesh: THREE.Mesh; baseY: number; phase: number; sp: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(shardGeo, shardMat);
      const ang = (i / 18) * Math.PI * 2;
      const rad = 2.6 + (i % 4) * 1.1;
      const bx = Math.cos(ang) * rad * 1.25;
      const by = (Math.sin(ang * 1.7) * 2.1) - 0.15;
      const bz = -1.8 + (i % 5) * 0.85;
      m.position.set(bx, by, bz);
      m.scale.setScalar(0.55 + (i % 4) * 0.28);
      m.rotation.set(i * 0.5, i * 0.7, i * 0.3);
      scene.add(m);
      shards.push({ mesh: m, baseY: by, phase: i * 0.9, sp: 0.3 + (i % 3) * 0.15 });
    }

    // THREE THIN Glowing Coral Strands (radius ~ 0.015), Figure-Eight / Orbit behind & in front
    const strandSpecs = [
      // Behind person (sweeps bottom-left -> behind waist -> right)
      {
        pts: [
          new THREE.Vector3(-6.2, -2.4, -0.8),
          new THREE.Vector3(-2.6, -1.35, -0.45),
          new THREE.Vector3(0.0, -0.1, -0.35),
          new THREE.Vector3(2.8, 0.85, -0.55),
          new THREE.Vector3(6.2, 1.5, -0.9),
        ],
        color: 0xff6a4d,
      },
      // Passing in front of lower figure
      {
        pts: [
          new THREE.Vector3(-5.8, -1.8, 1.4),
          new THREE.Vector3(-1.9, -1.1, 1.1),
          new THREE.Vector3(0.15, -0.8, 0.65),
          new THREE.Vector3(2.4, -0.35, 1.15),
          new THREE.Vector3(6.0, 0.45, 1.5),
        ],
        color: 0xff9a7a,
      },
      // Outer figure-eight ribbon orbiting wide
      {
        pts: [
          new THREE.Vector3(-5.6, 1.4, -0.5),
          new THREE.Vector3(-2.1, 0.3, 1.3),
          new THREE.Vector3(0.0, 0.75, -0.9),
          new THREE.Vector3(2.3, -0.55, 1.2),
          new THREE.Vector3(5.8, -1.65, -0.4),
        ],
        color: 0xff5c8a,
      },
    ];

    const strandGeos: { geo: THREE.TubeGeometry; totalCount: number; phase: number }[] = [];
    strandSpecs.forEach((sp, sIdx) => {
      const curve = new THREE.CatmullRomCurve3(sp.pts);
      const geo = new THREE.TubeGeometry(curve, 160, 0.016, 10, false);
      const mat = new THREE.MeshStandardMaterial({
        color: sp.color,
        emissive: sp.color,
        emissiveIntensity: 3.1,
        roughness: 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);
      const totalCount = geo.index ? geo.index.count : geo.attributes.position.count;
      strandGeos.push({ geo, totalCount, phase: sIdx * 1.4 });
    });

    // Soft ROUND Bokeh Orbs (#ffd9c9) — zero squares! Clustered bottom-left & bottom-right + large DOF orbs
    const orbTex = createSoftBokehOrbTexture();
    const orbCount = 130;
    const orbPos = new Float32Array(orbCount * 3);
    const orbBaseY = new Float32Array(orbCount);
    const orbVel = new Float32Array(orbCount);
    for (let i = 0; i < orbCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      // Cluster mostly bottom-left / bottom-right; ~15% wide atmospheric
      const wide = i % 6 === 0;
      orbPos[i * 3] = wide ? (Math.random() - 0.5) * 12 : side * (1.8 + Math.random() * 4.2);
      const by = wide ? (Math.random() - 0.3) * 4.5 : -2.6 + Math.random() * 2.2;
      orbPos[i * 3 + 1] = by;
      orbBaseY[i] = by;
      orbPos[i * 3 + 2] = (Math.random() - 0.3) * 5.0;
      orbVel[i] = 0.08 + Math.random() * 0.18;
    }
    const orbGeo = new THREE.BufferGeometry();
    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPos, 3));
    const orbMat = new THREE.PointsMaterial({
      size: 0.24,
      map: orbTex,
      color: 0xffd9c9,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bokehOrbs = new THREE.Points(orbGeo, orbMat);
    scene.add(bokehOrbs);

    // Extra large soft out-of-focus foreground bokeh orbs
    const bigPos = new Float32Array([-4.6, -1.9, 3.2, -3.5, -2.3, 3.6, 4.4, -1.8, 3.4, 3.6, -2.2, 3.0, -5.0, 0.2, 2.8, 4.9, 0.6, 2.9]);
    const bigGeo = new THREE.BufferGeometry();
    bigGeo.setAttribute('position', new THREE.BufferAttribute(bigPos, 3));
    const bigMat = new THREE.PointsMaterial({
      size: 0.85,
      map: orbTex,
      color: 0xffd9c9,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(bigGeo, bigMat));

    // Mouse orbit (±4°) + Scroll 6% dolly-in
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    let enterTime = -1;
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
        if (visible && enterTime < 0) enterTime = clock.getElapsedTime();
      },
      { threshold: 0.05 },
    );
    io.observe(wrapper);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();
      const revealAge = enterTime >= 0 ? Math.max(0, t - enterTime) : 0;

      cx += (mx - cx) * 0.05;
      cy += (my - cy) * 0.05;

      // 6% dolly-in on scroll (9.6 -> 9.02) + ±4° subtle mouse orbit
      const baseZ = 9.6 - dollyRef.current * 0.58;
      const yaw = (cx * 4 * Math.PI) / 180;
      const pitch = (-cy * 3 * Math.PI) / 180;
      camera.position.x = Math.sin(yaw) * baseZ;
      camera.position.y = 0.18 + Math.sin(pitch) * 1.1;
      camera.position.z = Math.cos(yaw) * baseZ;
      camera.lookAt(0, 0, 0);

      // Gentle floating tiles + depth parallax
      tiles.forEach((tile) => {
        const floatY = Math.sin(t * 0.72 + tile.phase) * 0.11;
        const depthFactor = 0.08 * (1 + tile.basePos.z * 0.25);
        tile.mesh.position.y = tile.basePos.y + floatY - cy * depthFactor;
        tile.mesh.position.x = tile.basePos.x + cx * depthFactor;
        tile.mesh.rotation.y = tile.baseRot[0] + Math.sin(t * 0.45 + tile.phase) * 0.09;
        tile.mesh.rotation.z = tile.baseRot[1] + Math.cos(t * 0.35 + tile.phase) * 0.04;
      });

      shards.forEach((sh) => {
        sh.mesh.position.y = sh.baseY + Math.sin(t * sh.sp + sh.phase) * 0.16;
        sh.mesh.rotation.x += 0.004 * sh.sp;
        sh.mesh.rotation.y += 0.005 * sh.sp;
      });

      // Smooth draw-in dash reveal on the 3 coral strands
      strandGeos.forEach((st) => {
        if (reducedMotion) {
          st.geo.setDrawRange(0, st.totalCount);
        } else {
          const p = Math.min(1, Math.max(0.18, (revealAge - st.phase * 0.22) / 1.8));
          const drawLen = Math.floor(st.totalCount * p);
          st.geo.setDrawRange(0, drawLen);
        }
      });

      // Twinkling upward bokeh drift
      const posAttr = orbGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < orbCount; i++) {
        const ny = ((orbBaseY[i] + t * orbVel[i] + 3.0) % 5.6) - 2.8;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;

      composer.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stCtx.revert();
      window.removeEventListener('mousemove', onMove);
      tiles.forEach((tItem) => tItem.tex.dispose());
      orbTex.dispose();
      baseCubeGeo.dispose();
      glassSideMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      haloRingGeo.dispose();
      haloRingMat.dispose();
      strandGeos.forEach((s) => s.geo.dispose());
      composer.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, [isMobile]);

  return (
    <section
      id="services"
      ref={wrapperRef}
      style={{
        background:
          'radial-gradient(circle at 50% 40%, rgba(70,18,40,0.35), #020104 75%)',
      }}
      className="relative z-10 w-full min-h-[95vh] lg:h-[165vh] bg-[#050308]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        {/* Small Top-Center Cinzel Heading (higher z-index, clear of all cubes) */}
        <div className="relative z-20 pt-20 sm:pt-24 text-center px-6 pointer-events-none select-none">
          <div className="font-mono-tech text-[9px] uppercase tracking-[0.5em] text-[#f3e9e4]/60 mb-2">
            SCENE 03
          </div>
          <h2
            style={{
              textShadow: '0 0 28px rgba(255,154,122,0.28)',
            }}
            className="font-cinzel font-normal text-[clamp(22px,2.6vw,40px)] uppercase tracking-[0.28em] leading-[1.22] text-[#f3e9e4]"
          >
            THE TECHNICAL
            <br />
            UNIVERSE
          </h2>
          <p className="mt-2 font-mono-tech text-[9px] uppercase tracking-[0.42em] text-[#f3e9e4]/55">
            IDEAS · MODELS · PEOPLE · IMPACT
          </p>
        </div>

        {/* Right-edge Cormorant Italic vertical statement */}
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col text-right font-cormorant italic text-[13px] tracking-[0.06em] text-white/45 absolute right-8 top-1/2 -translate-y-1/2 z-20 pointer-events-none select-none leading-relaxed"
        >
          <span>Better Models</span>
          <span>A Brighter</span>
          <span>Tomorrow</span>
        </div>

        {/* WebGL Three.js Host (desktop) / Responsive Glass Tiles (mobile) */}
        {isMobile ? (
          <div className="relative z-10 px-6 my-auto">
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              {TECH_TILES.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.14] bg-[#121018]/90 px-4 py-3 flex items-center gap-3"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <path d={item.icon.path} fill={`#${item.colorOverride || item.icon.hex}`} />
                  </svg>
                  <span className="font-sans text-xs font-semibold text-[#f3e9e4] truncate">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            ref={canvasHostRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
        )}

        <div className="relative z-20 pb-8 text-center font-mono-tech text-[9px] uppercase tracking-[0.35em] text-[#f3e9e4]/45 pointer-events-none">
          MOVE POINTER TO ORBIT · SCROLL TO DOLLY
        </div>
      </div>
    </section>
  );
}
