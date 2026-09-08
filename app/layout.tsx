import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OfferBanner } from "@/components/layout/OfferBanner";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import {
  generateOrganizationSchema,
  generateLocalBusinessSchema,
} from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

import { BrandExperienceProvider } from "@/components/providers/BrandExperienceProvider";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseMeta = generatePageMetadata({}, settings);

  if (settings.googleVerification) {
    return {
      ...baseMeta,
      verification: {
        google: settings.googleVerification,
      },
    };
  }

  return baseMeta;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const organizationSchema = generateOrganizationSchema(settings);
  const localBusinessSchema = generateLocalBusinessSchema(settings);

  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-[#FBF9F5] text-[#22100B]">
        {/* Root Organization Structured Data */}
        <JsonLd schema={organizationSchema} />

        {/* Dynamic Local Business / Bakery Structured Data */}
        <JsonLd schema={localBusinessSchema} />

        {/* Skip to Content for Accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:p-3 focus:bg-cocoa-900 focus:text-cream-50 focus:rounded-lg"
        >
          Skip to main content
        </a>

        {/* Brand Experience Provider managing Session Splash Screen & Fast Route Transitions */}
        <BrandExperienceProvider>
          {/* Top Fresh Batch Announcement Bar */}
          <OfferBanner />

          {/* Global Navigation */}
          <Navbar settings={settings} />

          {/* Main Content Area */}
          <main id="main-content" className="flex-1">
            {children}
          </main>

          {/* Reusable Floating WhatsApp Conversion Trigger */}
          <WhatsAppButton variant="floating" />

          {/* Artisanal Footer */}
          <Footer settings={settings} />
        </BrandExperienceProvider>
      </body>
    </html>
  );
}
