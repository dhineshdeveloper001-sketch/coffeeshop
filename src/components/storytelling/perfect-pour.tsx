"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * 05. The Perfect Pour
 * Scroll-scrubbed slow-motion cinematic crop/parallax sequence using dual
 * high-resolution local coffee photography layers (no broken external video).
 */
export function PerfectPourSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    let mm: { revert: () => void } | undefined;
    let cancelled = false;

    async function init() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !sectionRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();

      (mm as unknown as gsap.MatchMedia).add("(min-width: 1024px)", () => {
        const el = sectionRef.current;
        if (!el) return;

        const frame = el.querySelector("[data-pour-frame]");
        const primaryImg = el.querySelector("[data-pour-img-1]");
        const revealLayer = el.querySelector("[data-pour-reveal]");
        const copy = el.querySelector("[data-pour-copy]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=140%",
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Cinematic frame expands from inset window to full edge-to-edge bleed
        if (frame) {
          tl.fromTo(
            frame,
            { clipPath: "inset(8% 12% 8% 12%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              duration: 0.45,
            },
            0,
          );
        }

        if (primaryImg) {
          tl.fromTo(
            primaryImg,
            { scale: 1.18, yPercent: -6 },
            { scale: 1.02, yPercent: 6, ease: "none", duration: 1 },
            0,
          );
        }

        // Cross-reveal from extraction stream into finished silky pour
        if (revealLayer) {
          tl.fromTo(
            revealLayer,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "power1.inOut",
              duration: 0.55,
            },
            0.35,
          );
        }

        if (copy) {
          tl.fromTo(
            copy,
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" },
            0.4,
          );
        }
      });

      (mm as unknown as gsap.MatchMedia).add("(max-width: 1023px)", () => {
        const el = sectionRef.current;
        if (!el) return;
        const copy = el.querySelector("[data-pour-copy]");
        if (copy) {
          gsap.fromTo(
            copy,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 75%",
                once: true,
              },
            },
          );
        }
      });
    }

    init();

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, []);

  return (
    <section
      id="pour"
      ref={sectionRef}
      aria-labelledby="pour-heading"
      className="relative bg-[#17110E] border-t border-[#F2E9D8]/8"
    >
      <div className="relative h-[80svh] lg:h-[100svh] w-full overflow-hidden">
        <div
          data-pour-frame
          className="relative h-full w-full overflow-hidden bg-[#17110E] will-change-[clip-path]"
        >
          {/* Base Layer: Extraction */}
          <Image
            data-pour-img-1
            src="/images/story-extraction.jpg"
            alt="Rich espresso pouring from a bottomless portafilter"
            fill
            sizes="100vw"
            className="object-cover object-center will-change-transform"
          />

          {/* Scrub-Revealed Layer: Velvety Latte Pour */}
          <div
            data-pour-reveal
            className="absolute inset-0 will-change-[clip-path]"
          >
            <Image
              src="/images/story-pouring.jpg"
              alt="Silky microfoam milk poured into dark espresso"
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#17110E]/88 via-[#17110E]/30 to-[#17110E]/50"
          />
        </div>

        {/* Editorial Copy */}
        <div
          data-pour-copy
          className="pointer-events-none absolute inset-x-0 bottom-12 sm:bottom-16 z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 will-change-transform"
        >
          <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
            <span aria-hidden="true" className="h-px w-8 bg-[#C18A52]" />
            05 · The Perfect Pour
          </p>
          <h2
            id="pour-heading"
            className="mt-3 font-serif text-4xl sm:text-6xl font-medium leading-[1.02] text-[#F2E9D8]"
          >
            Measured to the second.
          </h2>
          <p className="mt-3 max-w-lg text-sm sm:text-base text-[#D8CBB8]">
            Twenty-eight seconds of extraction meets 62°C micro-textured milk —
            poured slow for natural sweetness and a lingering dark cacao finish.
          </p>
        </div>
      </div>
    </section>
  );
}
