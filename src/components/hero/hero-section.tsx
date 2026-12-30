"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useSiteConfig } from "@/hooks/use-site-config";

export function HeroSection() {
  const { config } = useSiteConfig();
  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-10 pt-24 pb-16">
        {/* Left: Luxury editorial typography floating over the live 3D espresso cup */}
        <div className="order-2 min-w-0 text-center lg:text-left lg:order-1 lg:col-span-6">
          <div className="mb-4 sm:mb-5 inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-[#D9A162]/30 bg-[#18120F]/75 px-3 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#E7B980]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: config.accentColor }}
            />
            {config.heroEyebrow}
          </div>

          <h1 className="font-serif font-medium uppercase leading-[0.9] tracking-[-0.03em] text-[#FAF3E6] text-[clamp(2.5rem,11vw,6.6rem)] drop-shadow-[0_14px_40px_rgba(0,0,0,0.6)]">
            <span className="block">{config.heroLine1}</span>
            <span
              className="block italic font-normal"
              style={{ color: config.accentColor }}
            >
              {config.heroLine2}
            </span>
          </h1>

          <p className="mx-auto lg:mx-0 mt-4 sm:mt-5 max-w-md text-sm sm:text-base leading-relaxed font-light text-[#DDD0BE]">
            {config.heroDescription}
          </p>

          <div className="mt-7 sm:mt-8 flex justify-center lg:justify-start">
            <Link
              href="/order"
              style={{ backgroundColor: config.accentColor }}
              className="group inline-flex min-h-[50px] h-[50px] w-full max-w-xs sm:max-w-none sm:w-auto items-center justify-center gap-2.5 rounded-full px-8 text-xs font-bold uppercase tracking-[0.2em] text-[#0E0A08] transition-opacity hover:opacity-90 shadow-[0_10px_34px_rgba(217,161,98,0.32)]"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={2.2} />
              {config.ctaLabel}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2.2}
              />
            </Link>
          </div>

          {/* Crisp minimal trust strip */}
          <div className="mx-auto lg:mx-0 mt-8 sm:mt-10 grid grid-cols-3 gap-3 sm:gap-4 max-w-md border-t border-[#E8B77C]/15 pt-5 text-center lg:text-left">
            <div>
              <p className="font-serif text-base sm:text-xl text-[#FAF3E6]">
                {config.stat1Value}
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#C9B8A3]">
                {config.stat1Label}
              </p>
            </div>
            <div className="border-l border-[#E8B77C]/15 pl-3 sm:pl-4">
              <p className="font-serif text-base sm:text-xl text-[#FAF3E6]">
                {config.stat2Value}
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#C9B8A3]">
                {config.stat2Label}
              </p>
            </div>
            <div className="border-l border-[#E8B77C]/15 pl-3 sm:pl-4">
              <p className="font-serif text-base sm:text-xl text-[#FAF3E6]">
                {config.stat3Value}
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#C9B8A3]">
                {config.stat3Label}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Open window showcasing the unified 3D espresso cup */}
        <div
          aria-hidden="true"
          className="order-1 h-[240px] sm:h-[320px] lg:order-2 lg:col-span-6 lg:h-[580px] w-full"
        />
      </div>

      {/* Subtle scroll cue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] text-[#D9A162]/85 animate-scroll-cue"
      >
        <span>Scroll</span>
        <span className="h-4 w-px bg-[#D9A162]/70" />
      </div>
    </section>
  );
}
