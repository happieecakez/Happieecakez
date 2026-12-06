import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || BUSINESS_CONFIG.name;

  return generatePageMetadata(
    {
      title: `Privacy Policy | ${brand}`,
      description: `How ${brand} collects, uses, and handles customer enquiry information.`,
      path: "/privacy-policy",
    },
    settings
  );
}

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  const brand = settings.brandName || BUSINESS_CONFIG.name;
  const email = settings.email || BUSINESS_CONFIG.email;
  const phoneDisplay = settings.phoneDisplay || BUSINESS_CONFIG.phoneDisplay;
  const location = settings.address || BUSINESS_CONFIG.location;

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Privacy Policy", url: "/privacy-policy" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-12 sm:py-16 lg:py-20"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 12% 14%, rgba(246, 221, 200, 0.65) 0%, transparent 45%), radial-gradient(ellipse at 88% 86%, rgba(246, 221, 200, 0.6) 0%, transparent 48%), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 100%)",
      }}
    >
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <header className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
            Your Trust Matters
          </p>
          <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#4B2419]/80">
            Legal &amp; Information
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-[#321B15] font-semibold tracking-tight">
            Privacy Policy
          </h1>
          <p className="font-sans text-sm text-[#321B15]/75">
            Effective for {brand} ({location})
          </p>
        </header>

        <article className="bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-soft p-6 sm:p-10 space-y-7 font-sans text-sm sm:text-base text-[#321B15]/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              1. Information We Collect
            </h2>
            <p>
              When you browse {brand}, you do not need to create an account or log in. We only collect information you voluntarily submit through our enquiry forms, newsletter signup, or WhatsApp enquiry flows:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#321B15]/85">
              <li>Customer name and phone number (for custom or general enquiries).</li>
              <li>Email address (if voluntarily entered for newsletter updates or enquiries).</li>
              <li>Custom brownie requirements, product/offer selections, and optional preferred dates.</li>
              <li>Non-identifying first-party interaction events (such as which product or button triggered a WhatsApp enquiry) to help us understand customer interest.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              2. How We Use Information
            </h2>
            <p>
              We use the details you provide solely to respond to your brownie or custom order enquiry, share availability and manual pricing details, coordinate baking and pickup/delivery via WhatsApp, and send requested product updates if you subscribed to our newsletter.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              3. How Information Is Stored
            </h2>
            <p>
              Submitted enquiry records and first-party interaction events are recorded through our website API and stored in our configured Supabase PostgreSQL database (with server-side access controls) so our team can follow up on your request.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              4. Third-Party Services
            </h2>
            <p>
              When you click an <strong>Enquire on WhatsApp</strong> button, you are redirected to WhatsApp (<code className="text-xs bg-[#FFF3E8] px-1.5 py-0.5 rounded">wa.me</code>) with your pre-filled enquiry message. Any messages you send on WhatsApp are governed by WhatsApp&apos;s own Privacy Policy and Terms of Service. Our website does not currently load third-party advertising pixels or external behavioral tracking cookies.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              5. Cookies &amp; Browser Storage
            </h2>
            <p>
              We do not set advertising or third-party tracking cookies for public visitors. We use strictly functional browser storage:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#321B15]/85">
              <li><strong>Session Storage:</strong> Prevents the opening splash screen from repeating during the same browsing session.</li>
              <li><strong>Essential Admin Cookie:</strong> An <code className="text-xs bg-[#FFF3E8] px-1.5 py-0.5 rounded">HttpOnly</code> session cookie is used exclusively for authorized bakery administrators signing into the admin portal.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              6. Data Sharing &amp; Security
            </h2>
            <p>
              Enquiry details are used by the {brand} team to handle your order request and are not sold to third parties. Database access for customer enquiries is restricted server-side. Please note that no internet transmission is guaranteed to be 100% secure, so avoid submitting sensitive financial details through web enquiry forms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              7. Data Retention
            </h2>
            <p>
              Enquiry records are retained as needed to manage customer orders and follow-ups. Specific retention durations are subject to business-owner review; you may request deletion or correction of your enquiry details at any time by contacting us.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              8. Your Rights &amp; Contact Information
            </h2>
            <p>
              You may request access to, correction of, or removal of your enquiry information by reaching out to us directly:
            </p>
            <ul className="list-none space-y-1 text-[#321B15]/90 pt-1">
              <li><strong>Phone / WhatsApp:</strong> {phoneDisplay}</li>
              <li><strong>Email:</strong> {email}</li>
              <li><strong>Location:</strong> {location}</li>
            </ul>
          </section>

          <div className="pt-4 border-t border-[#F6DDC8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#321B15]/70">
            <span>Note: Policy details are maintained for business-owner review.</span>
            <Link href="/contact" className="font-semibold text-[#4B2419] hover:underline">
              Contact Us &rarr;
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
