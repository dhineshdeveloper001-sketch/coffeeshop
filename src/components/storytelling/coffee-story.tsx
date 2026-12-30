"use client";

import { useEffect, useRef } from "react";

const STORY_CHAPTERS = [
  { num: "01", title: "The Roast", sub: "Small-lot Arabica beans warmed to amber clarity." },
  { num: "02", title: "The Grind", sub: "Dialled in fresh each morning for silky extraction." },
  { num: "03", title: "The Extract", sub: "Nine bars of pressure pulling golden crema." },
  { num: "04", title: "The Final Pour", sub: "Velvet microfoam finished by hand in stoneware." },
];

/**
 * Zero-GSAP, zero-WebGL-duplicate 3D Story Section.
 * Transparent sticky stage synced smoothly over the unified GlobalCoffeeScene
 * using a single lightweight passive scroll listener.
 */
export function CoffeeStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight, 1);
      const progress = Math.max(0, Math.min(1, -rect.top / total));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const activeFloat = progress * (STORY_CHAPTERS.length - 1);
      chapterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(activeFloat - idx);
        const opacity = Math.max(0, 1 - dist * 1.65);
        const translateY = (idx - activeFloat) * 26;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Our 3D Coffee Story"
      className="relative h-[185svh] sm:h-[210svh] w-full"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Minimal top label */}
        <div className="pointer-events-none absolute top-20 sm:top-24 left-0 right-0 z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
            Our Story
          </p>
        </div>

        {/* Synchronized bottom chapter title floating cleanly over the 3D scene */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] items-end px-4 sm:px-6 lg:px-10 pb-12 sm:pb-16">
          <div className="relative h-[110px] sm:h-[140px] w-full min-w-0">
            {STORY_CHAPTERS.map((chapter, idx) => (
              <div
                key={chapter.num}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                style={{ opacity: idx === 0 ? 1 : 0 }}
                className="absolute inset-0 flex min-w-0 items-end gap-4 sm:gap-7 will-change-transform"
              >
                <span className="shrink-0 font-serif text-5xl sm:text-7xl lg:text-8xl leading-[0.82] text-[#C18A52]/95 tabular-nums drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)]">
                  {chapter.num}
                </span>
                <div className="min-w-0 pb-0.5 sm:pb-2">
                  <h2 className="font-serif text-[clamp(1.65rem,6vw,3.85rem)] font-medium leading-[0.98] text-[#F2E9D8] drop-shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
                    {chapter.title}
                  </h2>
                  <p className="mt-1.5 max-w-md text-xs sm:text-sm text-[#D8CBB8]/90">
                    {chapter.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hairline scroll progress */}
        <div className="pointer-events-none absolute bottom-5 sm:bottom-6 left-4 right-4 sm:left-6 sm:right-6 lg:left-10 lg:right-10 z-10 h-px bg-[#F2E9D8]/18 overflow-hidden">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-[#C18A52] will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
