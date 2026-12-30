"use client";

import { useEffect, useRef, useState } from "react";

interface HeroCup3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Subtle real-time WebGL atmospheric steam & warm roasted ember particles
 * rendered over the hero espresso photography with Three.js (zero THREE.Clock warning,
 * zero opaque oval artifacts overlaying the photorealistic cup handle).
 */
export function HeroCup3D({ scrollProgressRef }: HeroCup3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      setSupported(false);
      return;
    }

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let cleanupFn: (() => void) | undefined;

    async function init() {
      const THREE = await import("three");
      if (disposed || !container) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        setSupported(false);
        return;
      }

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
      camera.position.set(0, 0, 5);

      // Soft warm amber floating dust/aroma motes
      const count = 48;
      const positions = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      const phases = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.15) * 7.5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
        speeds[i] = 0.002 + Math.random() * 0.004;
        phases[i] = Math.random() * Math.PI * 2;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const material = new THREE.PointsMaterial({
        color: 0xd6a46e,
        size: 0.045,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, material);
      scene.add(particles);

      const targetPointer = { x: 0, y: 0 };
      const currentPointer = { x: 0, y: 0 };
      const onPointerMove = (e: PointerEvent) => {
        targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
        targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize, { passive: true });

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.05 },
      );
      observer.observe(container);

      const startTime = performance.now();

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (!isVisible) return;

        const elapsed = (performance.now() - startTime) * 0.001;
        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;

        const scrollP = scrollProgressRef.current;

        particles.position.x = -currentPointer.x * 0.22;
        particles.position.y = currentPointer.y * 0.14 + scrollP * 0.8;
        particles.rotation.y = currentPointer.x * 0.08 + scrollP * 0.22;

        const posAttr = geometry.getAttribute(
          "position",
        ) as import("three").BufferAttribute;
        for (let i = 0; i < count; i++) {
          let y = posAttr.getY(i) + speeds[i];
          const x =
            posAttr.getX(i) + Math.sin(elapsed * 0.45 + phases[i]) * 0.0014;
          if (y > 2.6) y = -2.2;
          posAttr.setXY(i, x, y);
        }
        posAttr.needsUpdate = true;

        renderer.render(scene, camera);
      };

      animate();

      cleanupFn = () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        observer.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    init();

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, [scrollProgressRef]);

  if (!supported) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="h-full w-full pointer-events-none select-none"
    />
  );
}
