"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

const PILLARS = [
  { label: "Small-Batch", value: "Roasted weekly in-house" },
  { label: "Direct Origin", value: "Chikmagalur & Ethiopia" },
  { label: "Precision", value: "93°C water · 9-bar extraction" },
];

export function AboutSection() {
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
        const mainFrame = el.querySelector("[data-about-main-frame]");
        const mainImg = mainFrame?.querySelector("img");
        const insetFrame = el.querySelector("[data-about-inset]");
        const leftText = el.querySelector("[data-about-left]");
        const rightText = el.querySelector("[data-about-right]");

        if (mainFrame) {
          gsap.fromTo(
            mainFrame,
            { clipPath: "inset(14% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.0,
              ease: "power3.out",
              scrollTrigger: {
                trigger: root,
                start: "top 75%",
                once: true,
              },
            },
          );
        }

        if (mainImg) {
          gsap.fromTo(
            mainImg,
            { scale: 1.12, yPercent: -6 },
            {
              scale: 1.04,
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        }

        if (insetFrame) {
          gsap.fromTo(
            insetFrame,
            { yPercent: 18 },
            {
              yPercent: -14,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            },
          );
        }

        if (leftText) {
          gsap.fromTo(
            leftText,
            { x: -42, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: root,
                start: "top 72%",
                once: true,
              },
            },
          );
        }

        if (rightText) {
          gsap.fromTo(
            rightText,
            { x: 36, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.85,
              delay: 0.12,
              ease: "power3.out",
              scrollTrigger: {
                trigger: root,
                start: "top 70%",
                once: true,
              },
            },
          );
        }
      });

      (mm as unknown as gsap.MatchMedia).add("(max-width: 1023px)", () => {
        const el = sectionRef.current;
        if (!el) return;
        const blocks = gsap.utils.toArray<HTMLElement>(
          "[data-about-left], [data-about-right], [data-about-main-frame]",
          el,
        );
        blocks.forEach((block) => {
          gsap.fromTo(
            block,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: block,
                start: "top 85%",
                once: true,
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
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-[#241812] py-24 sm:py-32 lg:py-36 border-t border-[#F2E9D8]/8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Opposing-direction headline row */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end mb-14 sm:mb-20">
          <div data-about-left className="lg:col-span-7 will-change-transform">
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
              <span aria-hidden="true" className="h-px w-8 bg-[#C18A52]" />
              About BREWHAUS
            </p>
            <h2
              id="about-heading"
              className="mt-4 font-serif text-4xl sm:text-6xl font-medium leading-[1.02] tracking-[-0.01em] text-[#F2E9D8]"
            >
              Every Cup Tells
              <br />
              a Story.
            </h2>
          </div>

          <div
            data-about-right
            className="lg:col-span-5 will-change-transform"
          >
            <p className="text-sm sm:text-base leading-relaxed text-[#D8CBB8]">
              BREWHAUS was imagined as a quiet counterpoint to rushed coffee
              counters. Every roast is cupped for balance and sweetness rather
              than bitterness, poured into warm ceramic by baristas who care
              about the second between aroma and first sip.
            </p>
          </div>
        </div>

        {/* Layered overlapping photography composition */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="relative lg:col-span-8">
            <div
              data-about-main-frame
              className="relative aspect-[16/10] w-full overflow-hidden border border-[#F2E9D8]/10 bg-[#17110E] will-change-[clip-path]"
            >
              <Image
                src="/images/story-brewing.jpg"
                alt="Slow gooseneck pour-over ritual at the BREWHAUS bar"
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover object-center will-change-transform"
              />
            </div>

            {/* Secondary overlapping parallax inset (desktop) */}
            <div
              data-about-inset
              className="hidden lg:block absolute -bottom-10 -right-8 w-52 aspect-[3/4] overflow-hidden border-2 border-[#241812] bg-[#17110E] will-change-transform"
            >
              <Image
                src="/images/story-extraction.jpg"
                alt="Velvety golden espresso crema extraction detail"
                fill
                sizes="208px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Pillars */}
          <div className="lg:col-span-4 lg:pl-8">
            <dl className="divide-y divide-[#F2E9D8]/12 border-t border-b border-[#F2E9D8]/12">
              {PILLARS.map((pillar) => (
                <div key={pillar.label} className="py-5">
                  <dt className="text-[11px] uppercase tracking-[0.24em] text-[#C18A52]">
                    {pillar.label}
                  </dt>
                  <dd className="mt-1 font-serif text-xl text-[#F2E9D8]">
                    {pillar.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <Link
                href="/order"
                className="inline-flex h-12 items-center justify-center border border-[#C18A52] px-8 text-xs font-medium uppercase tracking-[0.22em] text-[#C18A52] transition-colors hover:bg-[#C18A52] hover:text-[#17110E]"
              >
                Try Demo Ordering
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
