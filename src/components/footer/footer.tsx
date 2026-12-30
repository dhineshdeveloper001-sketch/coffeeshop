"use client";

import Link from "next/link";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useSiteConfig } from "@/hooks/use-site-config";

export function Footer() {
  const { config } = useSiteConfig();

  return (
    <footer className="no-print border-t border-[#E8B77C]/12 bg-[#0B0806]/95 text-[#FAF3E6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: config.accentColor }}
              />
              <span className="font-serif text-xl tracking-[0.18em]">
                {config.brandName}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#C9B8A3] max-w-xs">
              {config.tagline} Small-batch specialty coffee roasted for clarity,
              aroma, and quiet morning ritual.
            </p>
            <p className="inline-block whitespace-nowrap border border-[#D9A162]/40 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#D9A162]">
              Demo Site · No Real Payments
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h3
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: config.accentColor }}
            >
              Explore
            </h3>
            <ul className="space-y-0 sm:space-y-1.5 text-sm text-[#C9B8A3]">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-[44px] items-center sm:min-h-0 sm:py-1 transition-colors hover:text-[#FAF3E6]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/order"
                  className="inline-flex min-h-[44px] items-center sm:min-h-0 sm:py-1 transition-colors hover:text-[#D9A162]"
                >
                  {config.ctaLabel}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex min-h-[44px] items-center sm:min-h-0 sm:py-1 text-xs uppercase tracking-[0.14em] text-[#C9B8A3]/75 transition-colors hover:text-[#D9A162]"
                >
                  Admin Studio
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours & Location */}
          <div className="space-y-4">
            <h3
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: config.accentColor }}
            >
              Visit Us
            </h3>
            <div className="space-y-2.5 text-sm text-[#C9B8A3]">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: config.accentColor }}
                  strokeWidth={1.6}
                />
                <span>
                  {config.locationLine1}
                  <br />
                  {config.locationLine2}
                </span>
              </p>
              <div className="pt-1 text-xs leading-relaxed text-[#C9B8A3]/90">
                <p>{config.hoursWeekday}</p>
                <p>{config.hoursWeekend}</p>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: config.accentColor }}
            >
              Contact
            </h3>
            <ul className="space-y-1 sm:space-y-2.5 text-sm text-[#C9B8A3]">
              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0"
                  style={{ color: config.accentColor }}
                  strokeWidth={1.6}
                />
                <a
                  href={`tel:${config.phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-[44px] items-center sm:min-h-0 transition-colors hover:text-[#FAF3E6]"
                >
                  {config.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Mail
                  className="h-4 w-4 shrink-0"
                  style={{ color: config.accentColor }}
                  strokeWidth={1.6}
                />
                <a
                  href={`mailto:${config.email}`}
                  className="inline-flex min-h-[44px] items-center sm:min-h-0 break-all sm:break-normal transition-colors hover:text-[#FAF3E6]"
                >
                  {config.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5 pt-2 sm:pt-1">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${config.brandName} on Instagram`}
                  className="inline-flex h-11 w-11 items-center justify-center border border-[#FAF3E6]/15 text-[#C9B8A3] transition-colors hover:border-[#D9A162] hover:text-[#D9A162]"
                >
                  <Instagram className="h-4 w-4" strokeWidth={1.6} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#FAF3E6]/10 pt-6 text-xs text-[#C9B8A3]/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {config.brandName}. Fictional demo
            brand.
          </p>
          <p className="tracking-[0.12em] uppercase text-[10px]">
            Crafted with Next.js · Three.js
          </p>
        </div>
      </div>
    </footer>
  );
}
