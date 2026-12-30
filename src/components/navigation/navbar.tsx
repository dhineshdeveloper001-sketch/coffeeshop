"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useSiteConfig } from "@/hooks/use-site-config";
import { ScrollProgressBar } from "@/components/navigation/scroll-progress";

const NAV_LINKS = [
  { href: "/", label: "Home" },
];

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, isHydrated, openDrawer } = useCart();
  const { config } = useSiteConfig();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`no-print fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled || pathname !== "/"
            ? "bg-[#0E0A08] border-b border-[#E8B77C]/15"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-10"
        >
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 text-[#F2E9D8] transition-opacity hover:opacity-85 shrink"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#D9A162]"
            />
            <span className="truncate font-serif text-sm sm:text-xl tracking-[0.1em] sm:tracking-[0.2em] font-medium">
              {config.brandName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs uppercase tracking-[0.2em] transition-colors ${
                    isActive
                      ? "text-[#C18A52]"
                      : "text-[#F2E9D8]/80 hover:text-[#F2E9D8]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/order"
              style={{ backgroundColor: config.accentColor }}
              className="inline-flex h-9 sm:h-10 shrink-0 items-center justify-center rounded-full px-3 sm:px-5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#0E0A08] transition-opacity hover:opacity-90 shadow-[0_4px_20px_rgba(217,161,98,0.28)] whitespace-nowrap"
            >
              {config.ctaLabel}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping cart with ${isHydrated ? itemCount : 0} items`}
              className="relative inline-flex h-9 sm:h-10 shrink-0 items-center gap-1.5 sm:gap-2 rounded-full border border-[#E8B77C]/25 bg-[#18120F]/90 px-2.5 sm:px-4 text-xs uppercase tracking-[0.16em] text-[#FAF3E6] transition-colors hover:border-[#D9A162] hover:text-[#D9A162] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span className="hidden sm:inline">Cart</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums transition-colors ${
                  isHydrated && itemCount > 0
                    ? "bg-[#C18A52] text-[#17110E]"
                    : "bg-[#332017] text-[#B8A795]"
                }`}
              >
                {isHydrated ? itemCount : 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center border border-[#F2E9D8]/15 text-[#F2E9D8] transition-colors hover:border-[#C18A52] hover:text-[#C18A52] md:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.6} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </nav>
        <ScrollProgressBar />
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="no-print fixed inset-0 z-50 bg-[#17110E]/85 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-dvh w-[min(88vw,300px)] flex-col justify-between overflow-y-auto border-l border-[#F2E9D8]/10 bg-[#1A130F] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#F2E9D8]/10 pb-4">
                  <span className="font-serif text-base sm:text-lg tracking-[0.16em] sm:tracking-[0.2em] text-[#F2E9D8]">
                    Relax Point
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation drawer"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#F2E9D8]/12 text-[#B8A795] transition-colors hover:border-[#C18A52] hover:text-[#F2E9D8] cursor-pointer"
                  >
                    <X className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                </div>

                <div className="mt-6 flex flex-col">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[48px] w-full items-center border-b border-[#F2E9D8]/5 py-3 font-serif text-2xl text-[#F2E9D8] transition-colors hover:text-[#C18A52]"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/order"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[48px] w-full items-center border-b border-[#F2E9D8]/5 py-3 font-serif text-2xl text-[#C18A52]"
                  >
                    Buy Coffee
                  </Link>
                </div>
              </div>

              <div className="mt-8 space-y-2 border-t border-[#F2E9D8]/10 pt-5 text-xs text-[#B8A795]">
                <p className="uppercase tracking-[0.2em] text-[#C18A52]">
                  Every Cup Tells a Story.
                </p>
                <p>Daily · 7:30 AM – 10:30 PM</p>
                <p className="text-[11px] text-[#B8A795]/75">
                  Demo storefront · No real payment collected
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
