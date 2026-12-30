"use client";

import Link from "next/link";
import { useSiteConfig } from "@/hooks/use-site-config";

export function ClosingWordmark() {
  const { config } = useSiteConfig();

  return (
    <section
      aria-label="Closing brand statement"
      className="no-print overflow-hidden border-t border-[#E8B77C]/12 bg-[#0E0A08]/88 pt-14 sm:pt-24 pb-8 sm:pb-10"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6 sm:mb-8">
          <p
            className="text-[11px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.26em]"
            style={{ color: config.accentColor }}
          >
            {config.locationLine2}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em]">
            <Link
              href="/order"
              style={{ borderColor: config.accentColor }}
              className="inline-flex min-h-[44px] items-center border-b text-[#FAF3E6] hover:opacity-80 transition-opacity"
            >
              {config.ctaLabel}
            </Link>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="font-serif text-[clamp(2rem,11.2vw,13rem)] font-medium leading-[0.88] tracking-[-0.03em] text-[#FAF3E6] select-none text-center sm:text-left whitespace-nowrap"
        >
          {config.brandName}
        </p>
      </div>
    </section>
  );
}
