import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, Dancing_Script } from "next/font/google";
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
import { SplashScreen } from "@/components/ui/SplashScreen";
import { PageTransition } from "@/components/providers/BrandExperienceProvider";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const dancingScript = Dancing_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable} ${dancingScript.variable}`}
    >
      <head>
        <link rel="preload" as="image" href="/brand/happiee-cakez-logo.jpg" />
        <link rel="preload" as="image" href="/brand/splash-brownies.webp" />
      </head>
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

        {/* Session-based branded opening splash screen */}
        <SplashScreen />

        {/* Top Fresh Batch Announcement Bar - PERSISTENT */}
        <OfferBanner />

        {/* Global Navigation - PERSISTENT */}
        <Navbar settings={settings} />

        {/* Main Content Area with fast non-blocking page transition */}
        <main id="main-content" className="flex-1 flex flex-col">
          <PageTransition>
            {children}
          </PageTransition>
        </main>

        {/* Reusable Floating WhatsApp Conversion Trigger - PERSISTENT */}
        <WhatsAppButton variant="floating" />

        {/* Artisanal Footer - PERSISTENT */}
        <Footer settings={settings} />
      </body>
    </html>
  );
}
