import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/config";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/book"],
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/auth/",
          "/book/date",
          "/book/details",
          "/book/service",
          "/book/success",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
