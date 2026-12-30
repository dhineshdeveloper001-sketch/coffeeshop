"use client";

import { useRef, type ReactNode } from "react";

interface EditorialTilt3DProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees */
  maxTilt?: number;
}

/**
 * Lightweight, zero-lag GPU-composited 3D perspective tilt wrapper.
 * - Zero React re-renders (updates DOM transform directly)
 * - Zero continuous RAF loops (only responds to fine pointer movement)
 * - Subtle warm amber specular highlight that follows the cursor
 */
export function EditorialTilt3D({
  children,
  className = "",
  maxTilt = 7,
}: EditorialTilt3DProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = frameRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - y) * maxTilt * 2;

    el.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.018, 1.018, 1.018)`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = "1";
      sheenRef.current.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(214, 164, 110, 0.18), transparent 62%)`;
    }
  };

  const handleLeave = () => {
    const el = frameRef.current;
    if (el) {
      el.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform:
          "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
