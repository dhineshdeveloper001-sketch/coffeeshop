"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "relax_point_site_config_v1";

export interface SiteConfig {
  brandName: string;
  tagline: string;
  accentColor: string;
  ctaLabel: string;
  heroEyebrow: string;
  heroLine1: string;
  heroLine2: string;
  heroDescription: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  universeEyebrow: string;
  universeLine1: string;
  universeAccent: string;
  universeDescription: string;
  locationLine1: string;
  locationLine2: string;
  hoursWeekday: string;
  hoursWeekend: string;
  phone: string;
  email: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: "Relax Point",
  tagline: "Every Cup Tells a Story.",
  accentColor: "#D9A162",
  ctaLabel: "Buy Coffee",
  heroEyebrow: "Small-Batch Specialty Coffee",
  heroLine1: "More Than",
  heroLine2: "a Cup.",
  heroDescription:
    "Single-origin Arabica roasted weekly for chocolate clarity, velvety crema, and unhurried mornings in Chennai.",
  stat1Value: "100%",
  stat1Label: "Arabica",
  stat2Value: "Weekly",
  stat2Label: "Roasted",
  stat3Value: "15 min",
  stat3Label: "Fresh Pour",
  universeEyebrow: "Origin · Craft · Ritual",
  universeLine1: "The",
  universeAccent: "Art",
  universeDescription:
    "Roasted weekly in small batches for clarity, chocolate sweetness, and unhurried mornings in Chennai.",
  locationLine1: "Khader Nawaz Khan Road, Nungambakkam",
  locationLine2: "Chennai, Tamil Nadu 600006",
  hoursWeekday: "Mon – Fri: 7:30 AM – 10:00 PM",
  hoursWeekend: "Sat – Sun: 8:00 AM – 11:00 PM",
  phone: "+91 44 4000 1920",
  email: "hello@relaxpoint.example",
};

interface SiteConfigContextValue {
  config: SiteConfig;
  isHydrated: boolean;
  updateConfig: (patch: Partial<SiteConfig>) => void;
  resetConfig: () => void;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SiteConfig>;
        setConfig({ ...DEFAULT_SITE_CONFIG, ...parsed });
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage may be unavailable
    }
    document.documentElement.style.setProperty("--site-accent", config.accentColor);
  }, [config, isHydrated]);

  const updateConfig = useCallback((patch: Partial<SiteConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_SITE_CONFIG);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    document.documentElement.style.setProperty(
      "--site-accent",
      DEFAULT_SITE_CONFIG.accentColor,
    );
  }, []);

  const value = useMemo<SiteConfigContextValue>(
    () => ({ config, isHydrated, updateConfig, resetConfig }),
    [config, isHydrated, updateConfig, resetConfig],
  );

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error("useSiteConfig must be used within SiteConfigProvider");
  }
  return ctx;
}
