"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Single persistent full-viewport Three.js 3D world powering the ENTIRE website.
 * - ONE WebGL context & ONE RAF loop across all routes (zero duplicate shaders/stalls)
 * - GPU-instanced floating roasted coffee beans (2 draw calls total)
 * - Scroll-choreographed 3D camera & cup journey on "/" (Hero -> Story -> Universe -> Menu -> Manifesto -> Footer)
 * - Calm ambient 3D lounge mode on subpages (/menu, /order, /feedback, /owner)
 * - Smoothly lerped scroll & pointer interpolation for silky 60fps motion
 */
export function GlobalCoffeeScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isHomeRef = useRef(pathname === "/");

  useEffect(() => {
    isHomeRef.current = pathname === "/";
  }, [pathname]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    let disposed = false;
    let rafId = 0;
    let pageVisible = !document.hidden;
    let cleanup: (() => void) | undefined;

    async function init() {
      const [THREE, { createCoffeeCupRig, createInstancedBeans }] =
        await Promise.all([
          import("three"),
          import("@/components/3d/procedural-cup"),
        ]);
      if (disposed || !host) return;

      const isMobile = window.innerWidth < 768;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        });
      } catch {
        return;
      }

      const dprCap = isMobile ? 1.0 : 1.25;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      const getFov = (aspect: number) =>
        aspect < 0.85 ? 44 : aspect < 1.25 ? 39 : 34;
      const camera = new THREE.PerspectiveCamera(
        getFov(window.innerWidth / Math.max(window.innerHeight, 1)),
        window.innerWidth / Math.max(window.innerHeight, 1),
        0.1,
        45,
      );
      camera.position.set(0, 1.9, isMobile ? 9.2 : 7.0);

      // Warm studio cinema lighting (rich burnished gold highlights)
      scene.add(new THREE.AmbientLight(0x5c3e2c, 1.25));

      const key = new THREE.DirectionalLight(0xffe6c2, 3.2);
      key.position.set(4.5, 6.5, 4.2);
      scene.add(key);

      const rim = new THREE.PointLight(0xd9a162, 34, 22, 1.2);
      rim.position.set(-4.2, 3.0, -2.8);
      scene.add(rim);

      const fill = new THREE.DirectionalLight(0xb88b63, 1.0);
      fill.position.set(-2.5, 1.2, 4.8);
      scene.add(fill);

      // 1. Hero/Story Sculpted 3D Stoneware Cup
      const cupRig = createCoffeeCupRig(THREE);
      scene.add(cupRig.group);

      // 2. GPU-Instanced Roasted Coffee Beans (2 draw calls total!)
      const beanCount = isMobile ? 16 : 28;
      const beansRig = createInstancedBeans(THREE, beanCount);
      scene.add(beansRig.group);

      // 3. Brushed Brass Orbital Halo Ring (subtle studio framing BEHIND the cup)
      const ringGeo = new THREE.TorusGeometry(2.15, 0.012, 8, 64);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xc18a52,
        roughness: 0.28,
        metalness: 0.88,
        transparent: true,
        opacity: 0.22,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.6;
      scene.add(ring);

      // 4. Golden Extraction Particle Stream
      const streamCount = isMobile ? 28 : 48;
      const streamPos = new Float32Array(streamCount * 3);
      const streamSeeds = new Float32Array(streamCount);
      for (let i = 0; i < streamCount; i++) {
        streamSeeds[i] = Math.random();
        const a = Math.random() * Math.PI * 2;
        const rad = Math.random() * 0.16;
        streamPos[i * 3] = Math.cos(a) * rad;
        streamPos[i * 3 + 1] = Math.random() * 3.0;
        streamPos[i * 3 + 2] = Math.sin(a) * rad;
      }
      const streamGeo = new THREE.BufferGeometry();
      streamGeo.setAttribute("position", new THREE.BufferAttribute(streamPos, 3));
      const streamMat = new THREE.PointsMaterial({
        color: 0xd6a46e,
        size: 0.06,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const stream = new THREE.Points(streamGeo, streamMat);
      scene.add(stream);

      // 5. Ambient warm golden dust motes spanning the whole viewport
      const dustCount = isMobile ? 35 : 70;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 14;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xd6a46e,
        size: 0.04,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      const dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);

      // Input state (zero React re-renders)
      const targetPtr = { x: 0, y: 0 };
      const currPtr = { x: 0, y: 0 };
      let targetScroll = 0;
      let smoothScroll = 0;
      let ambientBlend = isHomeRef.current ? 0 : 1;

      const updateScrollTarget = () => {
        const docH =
          document.documentElement.scrollHeight - window.innerHeight;
        targetScroll = docH > 0 ? clamp01(window.scrollY / docH) : 0;
      };
      updateScrollTarget();

      const onScroll = () => updateScrollTarget();
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        targetPtr.x = (e.clientX / window.innerWidth - 0.5) * 2;
        targetPtr.y = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(window.innerHeight, 1);
        const aspect = w / h;
        const mobile = w < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5));
        camera.fov = getFov(aspect);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        updateScrollTarget();
      };
      const onVisibility = () => {
        pageVisible = !document.hidden;
        if (pageVisible) {
          lastTime = performance.now();
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      let lastTime = performance.now();
      const startTime = lastTime;

      const steamAttr = cupRig.steamPoints.geometry.getAttribute(
        "position",
      ) as import("three").BufferAttribute;
      const streamAttr = streamGeo.getAttribute(
        "position",
      ) as import("three").BufferAttribute;
      const steamMat = cupRig.steamPoints
        .material as import("three").PointsMaterial;

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (!pageVisible) return;

        const now = performance.now();
        const dt = Math.min((now - lastTime) * 0.001, 0.05);
        lastTime = now;
        const t = (now - startTime) * 0.001;

        // Smooth damping (independent of refresh rate 60Hz / 120Hz / 144Hz)
        const damp = 1 - Math.exp(-dt * 6.5);
        const ptrDamp = 1 - Math.exp(-dt * 4.5);

        smoothScroll += (targetScroll - smoothScroll) * damp;
        currPtr.x += (targetPtr.x - currPtr.x) * ptrDamp;
        currPtr.y += (targetPtr.y - currPtr.y) * ptrDamp;

        const targetAmbient = isHomeRef.current ? 0 : 1;
        ambientBlend += (targetAmbient - ambientBlend) * (1 - Math.exp(-dt * 3.5));

        const p = smoothScroll;
        const desktop = window.innerWidth >= 1024;
        const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
        const portrait = aspect < 0.85;

        // Section progression windows across full homepage scroll:
        // 0.00 - 0.16 : Hero (cup framed right on desktop, centered top on mobile)
        // 0.16 - 0.44 : Story (cup dips & beans vortex -> extraction -> cup rises & blooms)
        // 0.44 - 0.58 : Coffee Universe (beans expand wide around editorial statement)
        // 0.58 - 0.78 : Signature Menu (cup shifts gently left-back, subtle glass depth)
        // 0.78 - 1.00 : Brand Manifesto + Feedback + Closing (calm side profile glow)
        const heroToStory = smoothstep(0.06, 0.22, p);
        const grindT = smoothstep(0.16, 0.30, p) * (1 - smoothstep(0.40, 0.54, p));
        const extractT = smoothstep(0.26, 0.42, p);
        const menuT = smoothstep(0.50, 0.64, p);
        const endT = smoothstep(0.76, 0.94, p);

        // --- Cup Transform ---
        const heroCupX = desktop ? 1.55 : 0;
        const heroCupY = desktop ? 0.05 : 1.05;
        const storyCupX = 0;
        const storyCupY = lerp(-2.4, 0.05, extractT);
        const menuCupX = desktop ? -2.3 : 0;
        const menuCupY = desktop ? -0.35 : -0.6;
        const endCupX = desktop ? 2.1 : 0;
        const endCupY = desktop ? -0.15 : -0.45;

        let cupX = lerp(heroCupX, storyCupX, heroToStory);
        cupX = lerp(cupX, menuCupX, menuT);
        cupX = lerp(cupX, endCupX, endT);
        cupX = lerp(cupX, desktop ? 2.2 : 0, ambientBlend);

        let cupY = lerp(heroCupY, storyCupY, heroToStory);
        cupY = lerp(cupY, menuCupY, menuT);
        cupY = lerp(cupY, endCupY, endT);
        cupY = lerp(cupY, -0.4, ambientBlend);

        // Smooth vertical bob
        cupY += Math.sin(t * 0.95) * 0.075;

        const baseScale = portrait ? 0.74 : desktop ? 1.02 : 0.88;
        let cupScale = lerp(baseScale, baseScale * 1.12, heroToStory * extractT);
        cupScale = lerp(cupScale, baseScale * 0.72, menuT);
        cupScale = lerp(cupScale, baseScale * 0.82, endT);
        cupScale = lerp(cupScale, baseScale * 0.68, ambientBlend);

        cupRig.group.position.set(cupX, cupY, lerp(0, -2.6, Math.max(menuT * 0.85, ambientBlend)));
        cupRig.group.scale.setScalar(cupScale);
        cupRig.group.rotation.y =
          -0.45 +
          t * 0.18 +
          currPtr.x * 0.45 +
          p * Math.PI * 2.2;
        cupRig.group.rotation.x = 0.12 + currPtr.y * 0.16 + heroToStory * 0.18 - menuT * 0.08;

        // Crema shader uniforms
        cupRig.cremaUniforms.uTime.value = t;
        cupRig.cremaUniforms.uFoamMix.value = clamp01(0.22 + smoothstep(0.28, 0.44, p) * 0.78);

        // Steam animation
        for (let i = 0; i < steamAttr.count; i++) {
          let y = steamAttr.getY(i) + cupRig.steamSpeeds[i] * (dt * 60);
          const x = steamAttr.getX(i) + Math.sin(t * 0.7 + i) * 0.0012;
          if (y > 3.45) y = 1.48;
          steamAttr.setXY(i, x, y);
        }
        steamAttr.needsUpdate = true;
        steamMat.opacity = lerp(0.22, 0.08, Math.max(menuT, ambientBlend));

        // --- Instanced Roasted Coffee Beans (anchored cleanly around the cup, never over hero text) ---
        const spread = portrait ? 0.65 : 0.88;
        const beanExpand =
          lerp(1.0, 0.38, grindT) *
          lerp(1.0, 1.45, menuT) *
          lerp(1.0, 1.35, ambientBlend);

        beansRig.group.position.set(
          lerp(cupX, 0, grindT),
          lerp(0.55, 0.25, menuT),
          lerp(-1.25, -2.1, Math.max(menuT, ambientBlend)),
        );
        beansRig.group.rotation.y = t * 0.08 + currPtr.x * 0.16 + p * Math.PI * 2.2;

        for (let i = 0; i < beansRig.beans.length; i++) {
          const b = beansRig.beans[i];
          const bx = b.basePos[0] * spread * beanExpand;
          // Keep beans behind the cup silhouette plane on Hero so they never block text or rim
          const rawZ = b.basePos[2] * spread * beanExpand;
          const bz = rawZ > 0.2 ? -rawZ : rawZ;
          const by =
            b.basePos[1] * (1 - grindT * 0.5) +
            Math.sin(t * b.speed + b.phase) * 0.16;
          b.rot[0] += b.rotSpeed[0] * (1 + grindT * 3.0) * (dt * 60);
          b.rot[1] += b.rotSpeed[1] * (1 + grindT * 3.0) * (dt * 60);
          beansRig.updateMatrix(i, bx, by, bz, b.rot[0], b.rot[1], b.rot[2], b.scale);
        }
        beansRig.commit();

        // --- Brass Halo Ring (positioned cleanly behind & below cup center) ---
        ring.position.set(
          lerp(cupX, 0, grindT),
          lerp(0.05, 0.25, menuT),
          lerp(-1.6, -2.4, Math.max(menuT, ambientBlend)),
        );
        ring.rotation.z = t * 0.1 + p * 1.6;
        ring.scale.setScalar(
          (portrait ? 0.62 : 0.92) *
            lerp(1.0, 0.72, grindT) *
            lerp(1.0, 1.2, menuT),
        );
        ringMat.opacity = lerp(0.24, 0.12, Math.max(menuT, ambientBlend));

        // --- Golden Extraction Particle Stream ---
        const streamOpacity =
          (1 - ambientBlend) *
          smoothstep(0.18, 0.28, p) *
          (1 - smoothstep(0.38, 0.48, p)) *
          0.85;
        streamMat.opacity = streamOpacity;
        if (streamOpacity > 0.01) {
          for (let i = 0; i < streamCount; i++) {
            let y = streamAttr.getY(i) - 0.06 * (dt * 60);
            if (y < -0.4) y = 2.6 + streamSeeds[i] * 0.8;
            streamAttr.setY(i, y);
          }
          streamAttr.needsUpdate = true;
        }

        // --- Gentle Floating Golden Dust ---
        dust.rotation.y = t * 0.02 + currPtr.x * 0.06;
        dust.position.y = Math.sin(t * 0.25) * 0.25;

        // --- Smooth Camera Parallax & Dolly ---
        const baseZ = portrait ? 9.8 : desktop ? 6.8 : 7.8;
        camera.position.x = currPtr.x * 0.42 + Math.sin(p * Math.PI * 1.4) * (portrait ? 0.2 : 0.75) * (1 - ambientBlend);
        camera.position.y = 2.15 - currPtr.y * 0.24 + grindT * 0.45 - menuT * 0.2;
        camera.position.z =
          baseZ -
          extractT * 0.45 * (1 - menuT) +
          menuT * 1.1 +
          ambientBlend * 1.3;
        camera.lookAt(0, portrait ? 0.25 : 0.55, 0);

        renderer.render(scene, camera);
      };

      animate();

      cleanup = () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        cupRig.dispose();
        beansRig.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        streamGeo.dispose();
        streamMat.dispose();
        dustGeo.dispose();
        dustMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      };
    }

    init();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 70% 42%, #332015 0%, #150e0a 48%, #0b0806 100%)",
      }}
    />
  );
}
