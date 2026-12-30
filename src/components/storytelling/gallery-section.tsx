"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { EditorialTilt3D } from "@/components/ui/editorial-tilt-3d";

const TILES = [
  {
    src: "/images/story-extraction.jpg",
    alt: "Espresso extraction stream",
    caption: "01 — Extraction",
    className: "aspect-[4/5] sm:aspect-[3/4] lg:col-span-4",
    yShift: -18,
  },
  {
    src: "/images/hero-espresso.jpg",
    alt: "Signature dark espresso on stone",
    caption: "02 — House Pour",
    className: "aspect-[16/10] sm:col-span-2 lg:col-span-7 lg:col-start-6 lg:mt-16",
    yShift: 22,
  },
  {
    src: "/images/menu-cold-brew.jpg",
    alt: "Cold brew over crystal ice",
    caption: "03 — 18h Cold Brew",
    className: "aspect-[4/5] sm:aspect-[3/4] lg:col-span-3 lg:col-start-2",
    yShift: 14,
  },
  {
    src: "/images/story-pouring.jpg",
    alt: "Silky microfoam latte pour",
    caption: "04 — Microfoam",
    className: "aspect-[4/5] sm:aspect-square lg:col-span-4 lg:-mt-10",
    yShift: -20,
  },
  {
    src: "/images/story-beans.jpg",
    alt: "Freshly roasted whole coffee beans",
    caption: "05 — Small-Batch Lots",
    className: "aspect-[4/5] sm:aspect-[3/4] lg:col-span-3",
    yShift: 16,
  },
];

export function GallerySection() {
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
        const items = gsap.utils.toArray<HTMLElement>("[data-gal-item]", el);
        items.forEach((item) => {
          const shift = Number(item.dataset.shift ?? "0");
          gsap.fromTo(
            item,
            { y: shift },
            {
              y: -shift,
              ease: "none",
              scrollTrigger: {
                trigger: item,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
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
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="bg-[#17110E] py-16 sm:py-28 lg:py-36 border-t border-[#F2E9D8]/10 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-12 sm:mb-16 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
              Contact Sheet
            </p>
            <h2
              id="gallery-heading"
              className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#F2E9D8]"
            >
              Crema, stone &amp; steam.
            </h2>
          </div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8A795]">
            Photographed on location
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 items-start">
          {TILES.map((tile) => (
            <figure
              key={tile.caption}
              data-gal-item
              data-shift={tile.yShift}
              className={`group w-full will-change-transform ${tile.className}`}
            >
              <EditorialTilt3D maxTilt={10} className="h-full w-full overflow-hidden bg-[#241812]">
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 40vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
              </EditorialTilt3D>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
