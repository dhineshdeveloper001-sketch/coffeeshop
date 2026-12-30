"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/menu/product-card";
import type { ProductDTO } from "@/types";

interface HorizontalMenuShowcaseProps {
  products: ProductDTO[];
}

export function HorizontalMenuShowcase({
  products,
}: HorizontalMenuShowcaseProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const mobileGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();

      // DESKTOP: Pinned Horizontal Scroll Signature Showcase
      (mm as unknown as gsap.MatchMedia).add("(min-width: 1024px)", () => {
        const wrapper = wrapperRef.current;
        const track = trackRef.current;
        if (!wrapper || !track) return;

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 80);

        const scrollTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (progressRef.current) {
          gsap.fromTo(
            progressRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: wrapper,
                start: "top top",
                end: () => `+=${getScrollDistance()}`,
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        // Scroll-linked subtle rotation, scale & image parallax per card
        const cards = gsap.utils.toArray<HTMLElement>("[data-hcard]", track);
        cards.forEach((card) => {
          const img = card.querySelector("img");
          gsap.fromTo(
            card,
            { rotate: 1.8, scale: 0.96 },
            {
              rotate: -1.8,
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: scrollTween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.12, xPercent: -4 },
              {
                scale: 1.12,
                xPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: scrollTween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          }
        });
      });

      // MOBILE & TABLET: Staggered scroll-triggered product reveals
      (mm as unknown as gsap.MatchMedia).add("(max-width: 1023px)", () => {
        const grid = mobileGridRef.current;
        if (!grid) return;

        const items = gsap.utils.toArray<HTMLElement>("[data-mcard]", grid);
        items.forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power2.out",
              scrollTrigger: {
                trigger: item,
                start: "top 86%",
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
      id="menu"
      aria-labelledby="menu-showcase-heading"
      className="relative bg-[#1A130F] border-t border-[#F2E9D8]/8"
    >
      {/* DESKTOP: Pinned Horizontal Scroll Track */}
      <div
        ref={wrapperRef}
        className="hidden lg:flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-[84px] pb-6"
      >
        {/* Top editorial bar */}
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between px-10 shrink-0">
          <div>
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
              <span aria-hidden="true" className="h-px w-8 bg-[#C18A52]" />
              04 · Signature Coffee
            </p>
            <h2
              id="menu-showcase-heading"
              className="mt-1.5 font-serif text-3xl xl:text-4xl font-medium leading-[1.06] text-[#F2E9D8]"
            >
              Six house pours, moving across the bar.
            </h2>
          </div>

          <div className="flex items-center gap-6 text-xs text-[#B8A795]">
            <span className="flex items-center gap-2 uppercase tracking-[0.18em]">
              Scroll to browse
              <ArrowRight className="h-3.5 w-3.5 text-[#C18A52]" strokeWidth={1.8} />
            </span>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1 uppercase tracking-[0.18em] text-[#C18A52] hover:text-[#F2E9D8] transition-colors"
            >
              Full Menu
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
          </div>
        </div>

        {/* Horizontal track */}
        <div className="flex-1 flex items-center py-3 min-h-0">
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] pr-16 will-change-transform"
          >
            {products.map((product, idx) => (
              <div
                key={product.id}
                data-hcard
                className="w-[310px] xl:w-[340px] shrink-0 flex flex-col"
              >
                <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-[#B8A795]">
                  <span className="font-serif text-sm text-[#C18A52] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>Small · Medium · Large</span>
                </div>
                <div className="flex-1">
                  <ProductCard
                    product={product}
                    compact
                    imageClassName="aspect-[16/10] max-h-[175px] xl:max-h-[210px]"
                  />
                </div>
              </div>
            ))}

            {/* Closing editorial card */}
            <div className="w-[300px] shrink-0 flex flex-col justify-center border border-[#F2E9D8]/12 bg-[#241812] p-8">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C18A52]">
                Ready to Order?
              </p>
              <h3 className="mt-4 font-serif text-3xl leading-tight text-[#F2E9D8]">
                Every cup brewed fresh to order.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8A795]">
                Review your tray, inspect server-verified GST billing, and
                generate a printable demo receipt.
              </p>
              <Link
                href="/order"
                className="mt-8 inline-flex h-12 items-center justify-center bg-[#C18A52] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#17110E] transition-colors hover:bg-[#D6A46E]"
              >
                Go to Billing
              </Link>
            </div>
          </div>
        </div>

        {/* Progress hairline */}
        <div className="mx-auto w-full max-w-7xl px-10 shrink-0">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#B8A795] mb-2">
            <span>01 · Espresso</span>
            <span>Small: Base · Medium: +₹20 · Large: +₹40</span>
            <span>06 · Mocha</span>
          </div>
          <div className="h-px w-full bg-[#F2E9D8]/15 overflow-hidden">
            <div
              ref={progressRef}
              className="h-full w-full origin-left bg-[#C18A52] scale-x-0"
            />
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET: Clean touch-friendly vertical grid */}
      <div className="lg:hidden py-20 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 sm:mb-12">
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C18A52]">
              <span aria-hidden="true" className="h-px w-8 bg-[#C18A52]" />
              Signature Coffee
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium leading-[1.08] text-[#F2E9D8]">
              Six house pours, dialled in daily.
            </h2>
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#B8A795]">
              Small: Base · Medium: +₹20 · Large: +₹40
            </p>
          </div>

          <div
            ref={mobileGridRef}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2"
          >
            {products.map((product) => (
              <div key={product.id} data-mcard>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
