import type { Metadata } from "next";
import Script from "next/script";
import { Playfair_Display, Plus_Jakarta_Sans, Dancing_Script } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const dancingScript = Dancing_Script({
  variable: "--font-script",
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
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable} ${dancingScript.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased min-h-screen flex flex-col bg-[#FBF9F5] text-[#22100B]">
        <Script
          id="hc-splash-guard"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(window.location.pathname==="/"&&sessionStorage.getItem("hc_splash_seen")!=="1"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("hc-splash-pending");}}catch(e){}})();`,
          }}
        />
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
