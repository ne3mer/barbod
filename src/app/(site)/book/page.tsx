import type { Metadata } from "next";
import {
  getPublicBusiness,
  getPublicServices,
  getPublicBarbers,
  getPublicBarberServicesMap,
} from "@/lib/public/business";
import { BookingFlow } from "@/components/public/booking-flow";
import {
  buildLocalizedUrl,
  buildPageAlternates,
  resolveRequestedLanguage,
} from "@/lib/seo/config";
import {
  buildBookingStructuredData,
  serializeJsonLd,
} from "@/lib/seo/structured-data";

type BookingPageProps = {
  searchParams: Promise<{ lang?: string | string[] }>;
};

export async function generateMetadata({
  searchParams,
}: BookingPageProps): Promise<Metadata> {
  const params = await searchParams;
  const lang = resolveRequestedLanguage(params.lang);
  const business = await getPublicBusiness("barbod-barber");
  const businessName = business?.name?.trim() || "Barbod Barber";

  const title =
    lang === "hu"
      ? `Online Időpontfoglalás | ${businessName} Budapest`
      : `Book Appointment Online | ${businessName} Budapest`;

  const description =
    lang === "hu"
      ? `Válasszon borbélyt és szolgáltatást, majd foglaljon időpontot gyorsan és kényelmesen online a ${businessName} budapesti szalonjába.`
      : `Select your preferred barber and grooming service, pick an available date and time, and book your appointment online at ${businessName} in Budapest.`;

  const canonicalUrl = buildLocalizedUrl("/book", lang);

  return {
    title: { absolute: title },
    description,
    alternates: buildPageAlternates("/book", lang),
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

export default async function PublicBookingPage({
  searchParams,
}: BookingPageProps) {
  const params = await searchParams;
  const lang = resolveRequestedLanguage(params.lang);
  const business = await getPublicBusiness("barbod-barber");

  if (!business) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="text-2xl font-bold">Barbod Barber</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Business is currently not configured.
        </p>
      </div>
    );
  }

  const [barbers, services, barberServicesMap] = await Promise.all([
    getPublicBarbers(business.id),
    getPublicServices(business.id),
    getPublicBarberServicesMap(),
  ]);

  const jsonLd = buildBookingStructuredData({
    business,
    services,
    lang,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <BookingFlow
        business={business}
        barbers={barbers}
        services={services}
        barberServicesMap={barberServicesMap}
        initialLang={lang}
      />
    </>
  );
}
