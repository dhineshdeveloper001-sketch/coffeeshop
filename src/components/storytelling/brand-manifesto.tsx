"use client";

import Image from "next/image";
import { EditorialTilt3D } from "@/components/ui/editorial-tilt-3d";

/**
 * Brand Manifesto with refined obsidian-espresso tint, burnished gold accents,
 * and balanced asymmetric photography frames.
 */
export function BrandManifesto() {
  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-heading"
      className="relative overflow-hidden bg-[#18120F]/84 py-16 sm:py-28 lg:py-36 border-t border-[#E8B77C]/12"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#D9A162] mb-8 sm:mb-10">
          <span aria-hidden="true" className="h-px w-8 bg-[#D9A162]" />
          Brand Story · Chennai, India
        </p>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <EditorialTilt3D maxTilt={6} className="rounded-2xl overflow-hidden">
              <div className="relative aspect-[4/5] max-h-[540px] w-full overflow-hidden rounded-2xl border border-[#E8B77C]/20 bg-[#0E0A08] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <Image
                  src="/images/story-brewing.jpg"
                  alt="Slow gooseneck pour-over ritual at Relax Point"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </EditorialTilt3D>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between lg:pl-8">
            <h2
              id="manifesto-heading"
              className="font-serif text-[clamp(2.4rem,7.8vw,6.2rem)] font-medium leading-[0.94] tracking-[-0.025em] text-[#FAF3E6] drop-shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
            >
              Every Cup
              <br />
              <span className="italic font-normal text-[#D9A162]">Tells</span> a
              Story.
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-12 items-end">
              <div className="space-y-4">
                <p className="text-sm sm:text-base leading-relaxed text-[#DDD0BE]">
                  Relax Point was shaped as a quiet counterpoint to rushed coffee
                  counters. Small-lot Chikmagalur and Ethiopian Arabica, roasted
                  weekly for dark cacao clarity and poured warm into stoneware.
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-[#D9A162]">
                  Chikmagalur · Yirgacheffe · Small Batch
                </p>
              </div>

              <EditorialTilt3D maxTilt={7} className="rounded-2xl overflow-hidden">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E8B77C]/20 bg-[#0E0A08] shadow-xl">
                  <Image
                    src="/images/story-extraction.jpg"
                    alt="Golden crema espresso extraction"
                    fill
                    sizes="(max-width: 1024px) 100vw, 28vw"
                    className="object-cover"
                  />
                </div>
              </EditorialTilt3D>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
