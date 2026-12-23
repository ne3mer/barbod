import type {
  PublicBarber,
  PublicBusiness,
  PublicService,
  PublicWorkingHours,
} from "@/lib/public/business";
import type { Language } from "@/lib/i18n/translations";
import { buildLocalizedUrl, getSiteUrl } from "./config";

const SCHEMA_DAY_OF_WEEK: Record<number, string> = {
  0: "https://schema.org/Sunday",
  1: "https://schema.org/Monday",
  2: "https://schema.org/Tuesday",
  3: "https://schema.org/Wednesday",
  4: "https://schema.org/Thursday",
  5: "https://schema.org/Friday",
  6: "https://schema.org/Saturday",
};

/**
 * Safely serializes JSON-LD for embedding inside a `<script type="application/ld+json">` tag.
 * Escapes `<` to prevent script-tag breakout XSS.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function normalizePriceCurrency(price: number, currency?: string | null): string {
  const normalized = (currency ?? "HUF").trim().toUpperCase();
  if ((normalized === "EUR" || normalized === "€") && price < 500) {
    return "EUR";
  }
  return "HUF";
}

function buildOpeningHoursSpecification(workingHours: PublicWorkingHours[]) {
  return workingHours
    .filter((wh) => wh.is_active && SCHEMA_DAY_OF_WEEK[wh.day_of_week])
    .map((wh) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAY_OF_WEEK[wh.day_of_week],
      opens: wh.start_time.slice(0, 5),
      closes: wh.end_time.slice(0, 5),
    }));
}

function buildPostalAddress(address: string | null | undefined) {
  const street = address?.trim();
  if (!street) return undefined;

  return {
    "@type": "PostalAddress",
    streetAddress: street,
    addressLocality: "Budapest",
    addressCountry: "HU",
  };
}

function buildServiceOffers(
  services: PublicService[],
  businessIdUri: string,
  lang: Language
) {
  return services
    .filter((s) => s.is_active)
    .map((svc) => {
      const name =
        lang === "hu" && svc.name_hu?.trim() ? svc.name_hu.trim() : svc.name_en.trim();
      const description =
        lang === "hu"
          ? svc.description_hu?.trim() || svc.description_en?.trim() || undefined
          : svc.description_en?.trim() || svc.description_hu?.trim() || undefined;
      const numericPrice = Number(svc.price) || 0;
      const priceCurrency = normalizePriceCurrency(numericPrice, svc.currency);

      return {
        "@type": "Offer",
        price: numericPrice,
        priceCurrency,
        availability: "https://schema.org/InStock",
        url: `${getSiteUrl()}/book?service=${encodeURIComponent(svc.id)}`,
        itemOffered: {
          "@type": "Service",
          name,
          ...(description ? { description } : {}),
          serviceType: "Barbering & Grooming",
          provider: { "@id": businessIdUri },
          areaServed: {
            "@type": "City",
            name: "Budapest",
          },
        },
      };
    });
}

interface HomeStructuredDataParams {
  business: PublicBusiness;
  services: PublicService[];
  barbers: PublicBarber[];
  workingHours: PublicWorkingHours[];
  lang: Language;
  heroImageUrl?: string;
}

/**
 * Builds the unified Schema.org @graph for the homepage:
 * - BarberShop (LocalBusiness)
 * - Organization
 * - WebSite
 * - OfferCatalog / Service items (from real active services)
 * - BreadcrumbList
 *
 * Strictly uses real business data from the repository/database and never
 * fabricates ratings, reviews, or unverified location claims.
 */
export function buildHomeStructuredData({
  business,
  services,
  barbers,
  workingHours,
  lang,
  heroImageUrl,
}: HomeStructuredDataParams): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const pageUrl = buildLocalizedUrl("/", lang);
  const organizationId = `${siteUrl}/#organization`;
  const localBusinessId = `${siteUrl}/#barbershop`;
  const websiteId = `${siteUrl}/#website`;

  const businessName = business.name?.trim() || "Barbod Barber";
  const description =
    lang === "hu"
      ? business.description_hu?.trim() || business.description_en?.trim() || undefined
      : business.description_en?.trim() || business.description_hu?.trim() || undefined;

  const postalAddress = buildPostalAddress(business.address);
  const openingHoursSpecification = buildOpeningHoursSpecification(workingHours);
  const offers = buildServiceOffers(services, localBusinessId, lang);

  const sameAs: string[] = [];
  if (business.instagram_url?.trim()) {
    sameAs.push(business.instagram_url.trim());
  }

  const googleMapsUrl = business.address?.trim()
    ? `https://maps.google.com/?q=${encodeURIComponent(business.address.trim())}`
    : undefined;

  const employees = barbers
    .filter((b) => b.is_active && b.name?.trim())
    .map((b) => ({
      "@type": "Person",
      name: b.name.trim(),
      jobTitle: "Barber",
      ...(b.profile_photo_url ? { image: b.profile_photo_url } : {}),
    }));

  const imageList = [
    business.logo_url?.trim(),
    heroImageUrl?.trim(),
    `${siteUrl}/opengraph-image`,
  ].filter((v): v is string => Boolean(v));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: businessName,
        url: siteUrl,
        ...(business.logo_url?.trim() ? { logo: business.logo_url.trim() } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(business.phone?.trim()
          ? {
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  telephone: business.phone.trim(),
                  contactType: "reservations",
                  availableLanguage: ["English", "Hungarian"],
                  areaServed: "HU",
                },
              ],
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: businessName,
        inLanguage: lang === "hu" ? "hu-HU" : "en-US",
        publisher: { "@id": organizationId },
      },
      {
        "@type": ["BarberShop", "LocalBusiness"],
        "@id": localBusinessId,
        name: businessName,
        url: siteUrl,
        ...(description ? { description } : {}),
        ...(imageList.length > 0 ? { image: imageList } : {}),
        ...(business.phone?.trim() ? { telephone: business.phone.trim() } : {}),
        ...(business.email?.trim() ? { email: business.email.trim() } : {}),
        ...(postalAddress ? { address: postalAddress } : {}),
        ...(googleMapsUrl ? { hasMap: googleMapsUrl } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        areaServed: {
          "@type": "City",
          name: "Budapest",
        },
        currenciesAccepted: "HUF, EUR",
        ...(openingHoursSpecification.length > 0
          ? { openingHoursSpecification }
          : {}),
        ...(employees.length > 0 ? { employee: employees } : {}),
        ...(offers.length > 0
          ? {
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: lang === "hu" ? "Borbély szolgáltatások" : "Barber Services",
                itemListElement: offers,
              },
            }
          : {}),
        potentialAction: {
          "@type": "ReserveAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/book`,
            actionPlatform: [
              "http://schema.org/DesktopWebPlatform",
              "http://schema.org/MobileWebPlatform",
            ],
          },
          result: {
            "@type": "Reservation",
            name: lang === "hu" ? "Borbély időpontfoglalás" : "Barbershop Appointment",
          },
        },
        parentOrganization: { "@id": organizationId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: lang === "hu" ? "Főoldal" : "Home",
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

interface BookingStructuredDataParams {
  business: PublicBusiness;
  services: PublicService[];
  lang: Language;
}

/**
 * Builds Schema.org JSON-LD for the `/book` appointment booking page.
 */
export function buildBookingStructuredData({
  business,
  services,
  lang,
}: BookingStructuredDataParams): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const homeUrl = buildLocalizedUrl("/", lang);
  const bookUrl = buildLocalizedUrl("/book", lang);
  const localBusinessId = `${siteUrl}/#barbershop`;
  const websiteId = `${siteUrl}/#website`;
  const businessName = business.name?.trim() || "Barbod Barber";

  const offers = buildServiceOffers(services, localBusinessId, lang);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${bookUrl}#webpage`,
        url: bookUrl,
        name:
          lang === "hu"
            ? `Időpontfoglalás | ${businessName}`
            : `Book Appointment | ${businessName}`,
        description:
          lang === "hu"
            ? `Foglaljon időpontot online a ${businessName} borbélyszalonban Budapesten.`
            : `Book your haircut or beard grooming appointment online at ${businessName} in Budapest.`,
        inLanguage: lang === "hu" ? "hu-HU" : "en-US",
        isPartOf: { "@id": websiteId },
        about: { "@id": localBusinessId },
        breadcrumb: { "@id": `${bookUrl}#breadcrumb` },
        ...(offers.length > 0
          ? {
              mainEntity: {
                "@type": "OfferCatalog",
                name: lang === "hu" ? "Foglalható szolgáltatások" : "Bookable Services",
                itemListElement: offers,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${bookUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: lang === "hu" ? "Főoldal" : "Home",
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: lang === "hu" ? "Időpontfoglalás" : "Book Appointment",
            item: bookUrl,
          },
        ],
      },
    ],
  };
}
