import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { buildLocalizedUrl, getSiteUrl } from "@/lib/seo/config";

export const revalidate = 3600;

async function getLatestContentTimestamp(): Promise<Date> {
  if (!isSupabaseConfigured()) {
    return new Date();
  }

  try {
    const admin = createAdminClient();
    if (!admin) return new Date();

    const [{ data: business }, { data: latestService }] = await Promise.all([
      admin
        .from("businesses")
        .select("updated_at")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      admin
        .from("services")
        .select("updated_at")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const timestamps = [business?.updated_at, latestService?.updated_at]
      .filter((v): v is string => Boolean(v))
      .map((v) => new Date(v).getTime())
      .filter((t) => Number.isFinite(t));

    if (timestamps.length > 0) {
      return new Date(Math.max(...timestamps));
    }
  } catch {
    // Fall back to current timestamp if DB is unreachable at build/crawl time
  }

  return new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const lastModified = await getLatestContentTimestamp();

  // Canonical public pages with bilingual hreflang alternates (EN default + HU)
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: {
        languages: {
          en: buildLocalizedUrl("/", "en"),
          hu: buildLocalizedUrl("/", "hu"),
        },
      },
    },
    {
      url: buildLocalizedUrl("/book", "en"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: buildLocalizedUrl("/book", "en"),
          hu: buildLocalizedUrl("/book", "hu"),
        },
      },
    },
  ];

  // Extensibility point: append future dynamic service detail or blog URLs here
  const dynamicEntries: MetadataRoute.Sitemap = [];

  // Deduplicate by URL to guarantee clean sitemap output
  const seen = new Set<string>();
  return [...staticEntries, ...dynamicEntries].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
