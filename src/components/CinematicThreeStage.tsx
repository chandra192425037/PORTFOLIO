import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface CinematicThreeStageProps {
  accentColor: string;
  secondaryColor?: string;
  focalMm?: number;
  className?: string;
}

/**
 * Real-time Three.js 3D Cinema Centerpiece:
 * Sculptural obsidian glass torus-knot + orbiting anamorphic lens rings +
 * volumetric ember dust field with ACES Filmic tone mapping, mouse parallax,
 * and scroll-driven camera dolly.
 */
export function CinematicThreeStage({
  accentColor,
  secondaryColor = '#f2efe9',
  focalMm = 35,
  className = '',
}: CinematicThreeStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const colorsRef = useRef({ accent: accentColor, secondary: secondaryColor, focalMm });
  colorsRef.current = { accent: accentColor, secondary: secondaryColor, focalMm };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090c, 0.095);

    const fov = focalMm <= 24 ? 58 : focalMm <= 35 ? 46 : focalMm <= 50 ? 38 : 30;
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 60);
    camera.position.set(0, 0.1, 6.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    host.appendChild(renderer.domElement);

    // Cinema Lighting Rig: Key light, cool fill, and warm rim light
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(accentColor, 26, 22, 1.5);
    keyLight.position.set(3.2, 2.2, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(secondaryColor, 14, 20, 1.6);
    rimLight.position.set(-4.0, -1.8, -2.5);
    scene.add(rimLight);

    const backRim = new THREE.DirectionalLight(accentColor, 1.6);
    backRim.position.set(-2, 3, -4);
    scene.add(backRim);

    const rig = new THREE.Group();
    rig.position.set(1.35, -0.05, 0);
    scene.add(rig);

    // Sculptural Obsidian Metallic Knot Core
    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.32, 200, 32, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x121318,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
      emissive: new THREE.Color(accentColor),
      emissiveIntensity: 0.14,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    rig.add(knotMesh);

    // Precision Wireframe Cage around core
    const wireGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const wireEdges = new THREE.EdgesGeometry(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.LineSegments(wireEdges, wireMat);
    rig.add(wireMesh);

    // Anamorphic Lens Aperture Rings
    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.012, 16, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    rig.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.75, 0.008, 12, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      transparent: true,
      opacity: 0.25,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.18;
    rig.add(ring2);

    // Volumetric Cinema Dust / Bokeh Particles
    const count = 420;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.68;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 1.2;
      scales[i] = 0.5 + Math.random();
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: accentColor,
      size: 0.042,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      rig.position.x = w < 900 ? 0 : 1.35;
    };
    onResize();
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    let raf = 0;
    const clock = new THREE.Clock();
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();
      curX += (targetX - curX) * 0.05;
      curY += (targetY - curY) * 0.05;

      // Sync live LUT + focal length changes
      const cur = colorsRef.current;
      keyLight.color.set(cur.accent);
      backRim.color.set(cur.accent);
      knotMat.emissive.set(cur.accent);
      wireMat.color.set(cur.accent);
      ringMat1.color.set(cur.accent);
      pMat.color.set(cur.accent);

      const targetFov = cur.focalMm <= 24 ? 58 : cur.focalMm <= 35 ? 46 : cur.focalMm <= 50 ? 38 : 30;
      if (Math.abs(camera.fov - targetFov) > 0.2) {
        camera.fov += (targetFov - camera.fov) * 0.08;
        camera.updateProjectionMatrix();
      }

      // Scroll-driven camera dolly
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      camera.position.z = 6.2 - scrollRatio * 1.6;
      camera.position.x = curX * 0.42;
      camera.position.y = 0.1 - curY * 0.28 - scrollRatio * 0.45;
      camera.lookAt(rig.position.x * 0.45, 0, 0);

      keyLight.position.x = 3.2 + curX * 2.5;
      keyLight.position.y = 2.2 - curY * 2.0;

      knotMesh.rotation.y = t * 0.26 + curX * 0.35;
      knotMesh.rotation.x = t * 0.16 + curY * 0.25;
      wireMesh.rotation.y = -t * 0.12;
      wireMesh.rotation.z = t * 0.08;
      ring1.rotation.z = t * 0.18;
      ring2.rotation.y = -t * 0.14;
      particles.rotation.y = t * 0.04 + curX * 0.08;

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      knotGeo.dispose();
      knotMat.dispose();
      wireGeo.dispose();
      wireEdges.dispose();
      wireMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
