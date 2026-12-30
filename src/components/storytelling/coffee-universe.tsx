"use client";

import Image from "next/image";
import { EditorialTilt3D } from "@/components/ui/editorial-tilt-3d";
import { useSiteConfig } from "@/hooks/use-site-config";

/**
 * Translucent Coffee Universe transition band floating over the unified 3D bean field.
 * High-contrast ivory/gold editorial typography with crisp 3D-tilted photo frames.
 */
export function CoffeeUniverse() {
  const { config } = useSiteConfig();
  return (
    <section
      aria-label="The Art of Coffee"
      className="relative overflow-hidden py-24 sm:py-36 lg:py-44 border-t border-[#E8B77C]/10"
    >
      {/* Floating interactive 3D photography accents */}
      <div className="hidden md:block absolute left-[5%] top-[18%] w-44 lg:w-56">
        <EditorialTilt3D maxTilt={9}>
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E8B77C]/20 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <Image
              src="/images/story-beans.jpg"
              alt="Roasted coffee beans floating in depth"
              fill
              sizes="224px"
              className="object-cover"
            />
          </div>
        </EditorialTilt3D>
      </div>

      <div className="hidden md:block absolute right-[5%] bottom-[16%] w-48 lg:w-60">
        <EditorialTilt3D maxTilt={9}>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#E8B77C]/20 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <Image
              src="/images/story-grinding.jpg"
              alt="Freshly ground specialty coffee"
              fill
              sizes="240px"
              className="object-cover"
            />
          </div>
        </EditorialTilt3D>
      </div>

      {/* Centered oversized editorial typography */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 text-center">
        <p
          className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] mb-5"
          style={{ color: config.accentColor }}
        >
          <span className="h-px w-6 opacity-60" style={{ backgroundColor: config.accentColor }} />
          {config.universeEyebrow}
          <span className="h-px w-6 opacity-60" style={{ backgroundColor: config.accentColor }} />
        </p>
        <p className="font-serif text-[clamp(2.4rem,9vw,8.4rem)] font-medium uppercase leading-[0.92] tracking-[-0.025em] text-[#FAF3E6] drop-shadow-[0_14px_42px_rgba(0,0,0,0.65)]">
          {config.universeLine1}{" "}
          <span className="italic font-normal" style={{ color: config.accentColor }}>
            {config.universeAccent}
          </span>{" "}
          of
          <br />
          Coffee.
        </p>
        <p className="mx-auto mt-6 max-w-md text-sm sm:text-base leading-relaxed text-[#D8CBB8]">
          {config.universeDescription}
        </p>
      </div>
    </section>
  );
}
