import type { Metadata } from "next";
import {
  getPublicBusiness,
  getPublicServices,
  getPublicPortfolio,
  getPublicWorkingHours,
  getPublicBarbers,
} from "@/lib/public/business";
import { fetchInstagramFeed } from "@/lib/instagram/client";
import { PublicHome } from "@/components/public/public-home";
import {
  buildLocalizedUrl,
  buildPageAlternates,
  resolveRequestedLanguage,
} from "@/lib/seo/config";
import {
  buildHomeStructuredData,
  serializeJsonLd,
} from "@/lib/seo/structured-data";

type HomePageProps = {
  searchParams: Promise<{ lang?: string | string[] }>;
};

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const lang = resolveRequestedLanguage(params.lang);
  const business = await getPublicBusiness("barbod-barber");

  const businessName = business?.name?.trim() || "Barbod Barber";
  const addressSnippet = business?.address?.trim()
    ? ` — ${business.address.trim()}, Budapest`
    : " in Budapest";

  const title =
    lang === "hu"
      ? `${businessName} | Prémium Borbélyszalon Budapesten`
      : `${businessName} | Precision Haircuts & Beard Grooming in Budapest`;

  const description =
    lang === "hu"
      ? `${businessName}${addressSnippet}. Precíziós férfi hajvágás, skin fade, ollós vágás és hagyományos pengés szakállformázás. Foglaljon időpontot online.`
      : `${businessName}${addressSnippet}. Precision men's haircuts, skin fades, scissor cuts, and traditional straight-razor beard grooming. Book online with your preferred barber.`;

  const canonicalUrl = buildLocalizedUrl("/", lang);

  return {
    title: { absolute: title },
    description,
    alternates: buildPageAlternates("/", lang),
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: businessName,
      title,
      description,
      locale: lang === "hu" ? "hu_HU" : "en_US",
      alternateLocale: lang === "hu" ? ["en_US"] : ["hu_HU"],
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const lang = resolveRequestedLanguage(params.lang);
  const business = await getPublicBusiness("barbod-barber");

  if (!business) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="text-2xl font-bold">Barbod Barber</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Barbershop business is currently being configured.
        </p>
      </div>
    );
  }

  const [barbers, services, portfolio, workingHours, instagramFeed] =
    await Promise.all([
      getPublicBarbers(business.id),
      getPublicServices(business.id),
      getPublicPortfolio(business.id),
      getPublicWorkingHours(business.id),
      fetchInstagramFeed(),
    ]);

  const firstPortfolioPath = portfolio[0]?.image_path;
  const heroImageUrl = firstPortfolioPath
    ? firstPortfolioPath.startsWith("http")
      ? firstPortfolioPath
      : process.env.NEXT_PUBLIC_SUPABASE_URL
        ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/portfolio/${firstPortfolioPath}`
        : undefined
    : undefined;

  const jsonLd = buildHomeStructuredData({
    business,
    services,
    barbers,
    workingHours,
    lang,
    heroImageUrl,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <PublicHome
        business={business}
        barbers={barbers}
        services={services}
        portfolio={portfolio}
        workingHours={workingHours}
        instagramItems={instagramFeed.data}
        initialLang={lang}
      />
    </>
  );
}
