import { LanguageProvider } from "@/lib/i18n/context";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getPublicBusiness } from "@/lib/public/business";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const business = await getPublicBusiness("barbod-barber");

  return (
    <LanguageProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-w-0 max-w-full">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex flex-1 flex-col min-w-0 max-w-full">
          {children}
        </main>
        <SiteFooter
          businessName={business?.name}
          address={business?.address}
          phone={business?.phone}
          email={business?.email}
          instagramUrl={business?.instagram_url}
        />
      </div>
    </LanguageProvider>
  );
}
