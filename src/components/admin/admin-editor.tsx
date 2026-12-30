"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Coffee,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Store,
  Trash2,
} from "lucide-react";
import {
  useSiteConfig,
  type SiteConfig,
} from "@/hooks/use-site-config";
import { useCart } from "@/hooks/use-cart";

const THEME_PRESETS = [
  { name: "Champagne Gold", color: "#D9A162" },
  { name: "Copper Amber", color: "#C87D4B" },
  { name: "Espresso Rose", color: "#C98B8B" },
  { name: "Matcha Sage", color: "#88A382" },
  { name: "Warm Bronze", color: "#B8935E" },
];

type TabKey = "BRAND" | "HERO" | "UNIVERSE" | "CONTACT";

export function AdminEditor() {
  const { config, updateConfig, resetConfig } = useSiteConfig();
  const { clearCart } = useCart();
  const [tab, setTab] = useState<TabKey>("BRAND");
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const setField = <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    updateConfig({ [key]: value });
  };

  const handleSave = () => {
    updateConfig(draft);
    notify("Changes saved live across the entire website.");
  };

  const handleResetWebsite = () => {
    const confirmed = window.confirm(
      "Reset the entire website (all text, branding, colors, and cart) back to factory defaults?",
    );
    if (!confirmed) return;
    resetConfig();
    clearCart();
    window.location.reload();
  };

  const handleClearCart = () => {
    clearCart();
    notify("Shopping cart cleared.");
  };

  const inputCls =
    "h-11 w-full rounded-xl border border-[#E8B77C]/20 bg-[#0E0A08] px-4 text-sm text-[#FAF3E6] placeholder:text-[#C9B8A3]/40 focus:border-[#D9A162] focus:outline-none";
  const labelCls =
    "block text-[11px] font-medium uppercase tracking-[0.18em] text-[#C9B8A3] mb-1.5";

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Top Action Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-[#E8B77C]/15 pb-6">
        <div>
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#D9A162]">
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
            Site Admin Studio
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium text-[#FAF3E6]">
            Edit &amp; <span className="italic font-normal text-[#D9A162]">Reset</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#C9B8A3]">
            Every edit updates live across Home, Buy Coffee, Navbar, and Footer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E8B77C]/25 bg-[#18120F] px-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF3E6] hover:border-[#D9A162] hover:text-[#D9A162]"
          >
            Live Site
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D9A162] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#0E0A08] hover:bg-[#E7B980] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={2.2} />
            Save All
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="mb-6 flex items-center gap-2 rounded-xl border border-[#D9A162]/45 bg-[#D9A162]/14 px-4 py-3 text-xs text-[#FAF3E6]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#D9A162]" strokeWidth={2} />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Tabs + Reset Panel */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 rounded-2xl border border-[#E8B77C]/15 bg-[#18120F]/92 p-2.5 sm:p-3">
            {(
              [
                { id: "BRAND", label: "Brand & Theme Color", icon: Palette },
                { id: "HERO", label: "Hero & Stats", icon: Coffee },
                { id: "UNIVERSE", label: "Art of Coffee Band", icon: SlidersHorizontal },
                { id: "CONTACT", label: "Location & Contact", icon: Store },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? "bg-[#D9A162] text-[#0E0A08]"
                      : "text-[#C9B8A3] hover:bg-[#211813] hover:text-[#FAF3E6]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Live Mini Preview */}
          <div className="rounded-2xl border border-[#E8B77C]/15 bg-[#18120F]/92 p-5">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9B8A3]">
              Live Hero Preview
            </p>
            <div className="mt-4 rounded-xl border border-[#E8B77C]/15 bg-[#0E0A08] p-5">
              <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: config.accentColor }}>
                {config.brandName}
              </p>
              <p className="mt-2 font-serif text-2xl leading-[0.95] text-[#FAF3E6]">
                {config.heroLine1}{" "}
                <span className="italic" style={{ color: config.accentColor }}>
                  {config.heroLine2}
                </span>
              </p>
              <span
                className="mt-4 inline-flex h-8 items-center rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0E0A08]"
                style={{ backgroundColor: config.accentColor }}
              >
                {config.ctaLabel}
              </span>
            </div>
          </div>

          {/* Reset Controls */}
          <div className="rounded-2xl border border-red-400/25 bg-red-950/20 p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-200">
              Reset Controls
            </p>
            <button
              type="button"
              onClick={handleClearCart}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E8B77C]/20 bg-[#18120F] text-xs font-medium text-[#FAF3E6] hover:border-[#D9A162] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              Clear Shopping Cart
            </button>
            <button
              type="button"
              onClick={handleResetWebsite}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-red-500/85 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-red-500 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              Reset Entire Website
            </button>
          </div>
        </aside>

        {/* Right: Active Editor Panel */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E8B77C]/15 bg-[#18120F]/92 p-5 sm:p-8 space-y-6">
          {tab === "BRAND" && (
            <>
              <h2 className="font-serif text-2xl text-[#FAF3E6]">
                Brand &amp; Theme Color
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Brand Name</label>
                  <input
                    className={inputCls}
                    value={config.brandName}
                    onChange={(e) => setField("brandName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Primary Button Label</label>
                  <input
                    className={inputCls}
                    value={config.ctaLabel}
                    onChange={(e) => setField("ctaLabel", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Brand Tagline</label>
                <input
                  className={inputCls}
                  value={config.tagline}
                  onChange={(e) => setField("tagline", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Accent Color</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.color}
                      type="button"
                      onClick={() => setField("accentColor", preset.color)}
                      className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs transition-colors cursor-pointer ${
                        config.accentColor.toLowerCase() === preset.color.toLowerCase()
                          ? "border-[#FAF3E6] bg-[#211813] text-[#FAF3E6]"
                          : "border-[#E8B77C]/18 bg-[#0E0A08] text-[#C9B8A3] hover:border-[#E8B77C]/50"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: preset.color }}
                      />
                      {preset.name}
                    </button>
                  ))}
                  <input
                    type="color"
                    aria-label="Custom accent color"
                    value={config.accentColor}
                    onChange={(e) => setField("accentColor", e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-[#E8B77C]/25 bg-[#0E0A08] p-1"
                  />
                </div>
              </div>
            </>
          )}

          {tab === "HERO" && (
            <>
              <h2 className="font-serif text-2xl text-[#FAF3E6]">
                Hero Section &amp; Stats
              </h2>
              <div>
                <label className={labelCls}>Eyebrow Badge</label>
                <input
                  className={inputCls}
                  value={config.heroEyebrow}
                  onChange={(e) => setField("heroEyebrow", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Headline Line 1</label>
                  <input
                    className={inputCls}
                    value={config.heroLine1}
                    onChange={(e) => setField("heroLine1", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Headline Line 2 (Accent)</label>
                  <input
                    className={inputCls}
                    value={config.heroLine2}
                    onChange={(e) => setField("heroLine2", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Hero Description</label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-[#E8B77C]/20 bg-[#0E0A08] p-4 text-sm text-[#FAF3E6] focus:border-[#D9A162] focus:outline-none"
                  value={config.heroDescription}
                  onChange={(e) => setField("heroDescription", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className={labelCls}>Stat 1</label>
                  <input
                    className={inputCls}
                    value={config.stat1Value}
                    onChange={(e) => setField("stat1Value", e.target.value)}
                  />
                  <input
                    className={inputCls}
                    value={config.stat1Label}
                    onChange={(e) => setField("stat1Label", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Stat 2</label>
                  <input
                    className={inputCls}
                    value={config.stat2Value}
                    onChange={(e) => setField("stat2Value", e.target.value)}
                  />
                  <input
                    className={inputCls}
                    value={config.stat2Label}
                    onChange={(e) => setField("stat2Label", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Stat 3</label>
                  <input
                    className={inputCls}
                    value={config.stat3Value}
                    onChange={(e) => setField("stat3Value", e.target.value)}
                  />
                  <input
                    className={inputCls}
                    value={config.stat3Label}
                    onChange={(e) => setField("stat3Label", e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {tab === "UNIVERSE" && (
            <>
              <h2 className="font-serif text-2xl text-[#FAF3E6]">
                Art of Coffee Band
              </h2>
              <div>
                <label className={labelCls}>Eyebrow Text</label>
                <input
                  className={inputCls}
                  value={config.universeEyebrow}
                  onChange={(e) => setField("universeEyebrow", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Word 1</label>
                  <input
                    className={inputCls}
                    value={config.universeLine1}
                    onChange={(e) => setField("universeLine1", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Accent Word</label>
                  <input
                    className={inputCls}
                    value={config.universeAccent}
                    onChange={(e) => setField("universeAccent", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-[#E8B77C]/20 bg-[#0E0A08] p-4 text-sm text-[#FAF3E6] focus:border-[#D9A162] focus:outline-none"
                  value={config.universeDescription}
                  onChange={(e) =>
                    setField("universeDescription", e.target.value)
                  }
                />
              </div>
            </>
          )}

          {tab === "CONTACT" && (
            <>
              <h2 className="font-serif text-2xl text-[#FAF3E6]">
                Location, Hours &amp; Contact
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Address Line 1</label>
                  <input
                    className={inputCls}
                    value={config.locationLine1}
                    onChange={(e) => setField("locationLine1", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Address Line 2</label>
                  <input
                    className={inputCls}
                    value={config.locationLine2}
                    onChange={(e) => setField("locationLine2", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Weekday Hours</label>
                  <input
                    className={inputCls}
                    value={config.hoursWeekday}
                    onChange={(e) => setField("hoursWeekday", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Weekend Hours</label>
                  <input
                    className={inputCls}
                    value={config.hoursWeekend}
                    onChange={(e) => setField("hoursWeekend", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Phone</label>
                  <input
                    className={inputCls}
                    value={config.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    className={inputCls}
                    value={config.email}
                    onChange={(e) => setField("email", e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
