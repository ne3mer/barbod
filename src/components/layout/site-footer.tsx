"use client";

import Link from "next/link";
import { MapPin, Phone, Scissors } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

interface SiteFooterProps {
  businessName?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  instagramUrl?: string | null;
}

export function SiteFooter({
  businessName,
  address,
  phone,
  email,
  instagramUrl,
}: SiteFooterProps) {
  const { t } = useLanguage();
  const displayName = businessName?.trim() || "Barbod Barber";
  const displayAddress = address?.trim();
  const displayPhone = phone?.trim();
  const displayEmail = email?.trim();
  const mapsUrl = displayAddress
    ? `https://maps.google.com/?q=${encodeURIComponent(displayAddress)}`
    : null;

  return (
    <footer className="mt-auto border-t border-white/10 bg-card/60 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity"
            >
              <Scissors className="size-4 text-primary" />
              <span className="font-serif tracking-widest uppercase text-base font-medium">
                {displayName}
              </span>
            </Link>
            <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
              Budapest, Hungary · Premium Barbershop &amp; Precision Grooming Atelier
            </p>

            {/* Consistent machine-readable NAP (Name, Address, Phone) */}
            <address className="not-italic flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground pt-1">
              {displayAddress && mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                >
                  <MapPin className="size-3 text-primary shrink-0" />
                  <span>{displayAddress}, Budapest</span>
                </a>
              )}
              {displayPhone && (
                <a
                  href={`tel:${displayPhone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-mono hover:text-primary transition-colors"
                >
                  <Phone className="size-3 text-primary shrink-0" />
                  <span>{displayPhone}</span>
                </a>
              )}
              {displayEmail && (
                <a
                  href={`mailto:${displayEmail}`}
                  className="font-mono hover:text-primary transition-colors"
                >
                  {displayEmail}
                </a>
              )}
            </address>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs uppercase font-medium tracking-wider text-muted-foreground"
          >
            <Link href="/#services" className="hover:text-primary transition-colors">
              {t.navServices}
            </Link>
            <Link href="/#barbers" className="hover:text-primary transition-colors">
              {t.navBarbers}
            </Link>
            <Link href="/#portfolio" className="hover:text-primary transition-colors">
              {t.navPortfolio}
            </Link>
            <Link href="/#reviews" className="hover:text-primary transition-colors">
              {t.navReviews}
            </Link>
            <Link href="/#hours" className="hover:text-primary transition-colors">
              {t.navHours}
            </Link>
            <Link href="/book" className="text-primary hover:opacity-80 transition-opacity">
              {t.bookNow}
            </Link>
            {instagramUrl?.trim() && (
              <a
                href={instagramUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                {t.instagram}
              </a>
            )}
            <Link
              href="/admin/login"
              rel="nofollow"
              className="hover:text-primary transition-colors"
            >
              {t.adminLogin}
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
          <p>© {new Date().getFullYear()} {displayName}. All rights reserved.</p>
          <p className="text-xs text-muted-foreground/75 font-mono">
            {displayAddress ? `${displayAddress} · Budapest` : "Budapest, Europe/Budapest"}
          </p>
        </div>
      </div>
    </footer>
  );
}
