import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";

import { APP_NAME } from "@/config/app";
import { AnalyticsScripts } from "@/components/seo/analytics-scripts";
import { getAnalyticsConfig, getSiteMetadataBase } from "@/lib/seo/config";

import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const { googleSiteVerification } = getAnalyticsConfig();

export const viewport: Viewport = {
  themeColor: "#0B0C0E",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: getSiteMetadataBase(),
  applicationName: APP_NAME,
  title: {
    default: `${APP_NAME} | Precision Haircuts & Beard Grooming in Budapest`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "Barbod Barber in Budapest: precision men's haircuts, skin fades, scissor cuts, and traditional straight-razor beard grooming. Book your appointment online.",
  keywords: [
    "Barbod Barber",
    "barbershop Budapest",
    "men's haircut Budapest",
    "skin fade Budapest",
    "beard grooming Budapest",
    "borbély Budapest",
    "férfi hajvágás Budapest",
    "szakálligazítás Budapest",
  ],
  authors: [{ name: APP_NAME }],
  creator: APP_NAME,
  publisher: APP_NAME,
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    locale: "en_US",
    alternateLocale: ["hu_HU"],
    title: `${APP_NAME} | Precision Haircuts & Beard Grooming in Budapest`,
    description:
      "Precision men's haircuts, skin fades, and traditional straight-razor beard grooming in Budapest. Book online with your preferred barber.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${APP_NAME} — Precision Haircuts & Beard Grooming in Budapest`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} | Precision Haircuts & Beard Grooming in Budapest`,
    description:
      "Precision men's haircuts, skin fades, and traditional straight-razor beard grooming in Budapest. Book online.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  ...(googleSiteVerification
    ? {
        verification: {
          google: googleSiteVerification,
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark h-full antialiased ${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground font-sans">
        {children}
        <AnalyticsScripts />
      </body>
    </html>
  );
}
