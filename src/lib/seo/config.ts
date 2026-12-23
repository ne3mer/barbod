import type { Metadata } from "next";
import type { Language } from "@/lib/i18n/translations";

export const DEFAULT_PRODUCTION_SITE_URL = "https://barbodbarber.com";

/**
 * Resolves the canonical public site origin synchronously for metadata,
 * sitemap, robots, and JSON-LD structured data.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const withProtocol = vercelProd.startsWith("http")
      ? vercelProd
      : `https://${vercelProd}`;
    return withProtocol.replace(/\/$/, "");
  }

  if (process.env.NODE_ENV === "production") {
    return DEFAULT_PRODUCTION_SITE_URL;
  }

  return "http://localhost:3000";
}

export function getSiteMetadataBase(): URL {
  return new URL(getSiteUrl());
}

/**
 * Optional analytics & Search Console verification configuration.
 * Never defaults to placeholder or fabricated IDs.
 */
export function getAnalyticsConfig() {
  return {
    googleSiteVerification:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined,
    gaMeasurementId:
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined,
    gtmId: process.env.NEXT_PUBLIC_GTM_ID?.trim() || undefined,
  };
}

/**
 * Normalizes a requested language query param into a supported locale.
 */
export function resolveRequestedLanguage(
  rawLang?: string | string[]
): Language {
  const value = Array.isArray(rawLang) ? rawLang[0] : rawLang;
  return value === "hu" ? "hu" : "en";
}

/**
 * Builds a canonical relative or absolute URL for a route & language variant.
 * English is the default canonical URL (clean path without query string);
 * Hungarian uses `?lang=hu` matching the existing bilingual routing architecture.
 */
export function buildLocalizedPath(path: string, lang: Language): string {
  const cleanPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return lang === "hu" ? `${cleanPath}?lang=hu` : cleanPath;
}

export function buildLocalizedUrl(path: string, lang: Language): string {
  const base = getSiteUrl();
  const localizedPath = buildLocalizedPath(path, lang);
  return localizedPath === "/" ? base : `${base}${localizedPath}`;
}

/**
 * Generates Next.js Metadata `alternates` with self-referencing canonical
 * and bidirectional hreflang annotations (en, hu, x-default).
 */
export function buildPageAlternates(
  path: string,
  lang: Language
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: buildLocalizedUrl(path, lang),
    languages: {
      en: buildLocalizedUrl(path, "en"),
      hu: buildLocalizedUrl(path, "hu"),
      "x-default": buildLocalizedUrl(path, "en"),
    },
  };
}

const OPTIMIZABLE_HOST_PATTERNS = [
  /^images\.unsplash\.com$/i,
  /\.supabase\.co$/i,
  /\.cdninstagram\.com$/i,
  /\.fbcdn\.net$/i,
];

/**
 * Checks whether an image URL is safe to pass through Next.js Image Optimization
 * (local path or matching `next.config.ts` `images.remotePatterns`).
 * Unknown external URLs gracefully fall back to `unoptimized` to prevent runtime crashes.
 */
export function isOptimizableImageUrl(src: string | null | undefined): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== "https:") return false;
    return OPTIMIZABLE_HOST_PATTERNS.some((pattern) =>
      pattern.test(parsed.hostname)
    );
  } catch {
    return false;
  }
}
