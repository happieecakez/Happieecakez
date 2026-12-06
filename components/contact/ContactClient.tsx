"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, Instagram, Clock, MessageCircle, HelpCircle, ChevronRight, Home } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BakeryPageBackdrop } from "@/components/layout/BakeryPageBackdrop";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WhatsAppBulkButton } from "@/components/whatsapp";
import { SiteSettings } from "@/types/settings";
import { CONTACT_FAQS } from "@/lib/seo/constants";

interface ContactClientProps {
  settings: SiteSettings;
}

export default function ContactClient({ settings }: ContactClientProps) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  return (
    <BakeryPageBackdrop className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="text-xs text-cocoa-700/80 mb-8">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-cocoa-950 flex items-center gap-1">
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
            </li>
            <li className="font-semibold text-cocoa-950" aria-current="page">
              Contact
            </li>
          </ol>
        </nav>

        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="font-script text-[26px] sm:text-[32px] text-[#B95C44] leading-none">
            We&apos;re just a message away
          </p>
          <SectionHeading
            eyebrow="Get in Touch"
            title="We'd Love to Hear From You"
            description="Have a question about our brownies, need a custom quote, or want to discuss a bulk celebration order? Reach out directly via WhatsApp or phone."
            align="center"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Contact Details Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Contact Card */}
            <div className="bg-cream-50 rounded-2xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft space-y-6">
              <h3 className="font-serif text-2xl text-cocoa-950 font-normal">
                Direct Contact
              </h3>

              <ul className="space-y-4 text-sm text-cocoa-800">
                <li className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-cream-200 flex items-center justify-center text-cocoa-900 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-cocoa-600 font-semibold">
                      Phone Call
                    </span>
                    <a
                      href={`tel:${settings.phone}`}
                      className="font-medium text-cocoa-950 hover:underline"
                    >
                      {settings.phoneDisplay || settings.phone}
                    </a>
                  </div>
                </li>

                <li className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#25D366]/15 flex items-center justify-center text-[#25D366] shrink-0">
                    <MessageCircle className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-cocoa-600 font-semibold">
                      WhatsApp Pre-Orders
                    </span>
                    <a
                      href={`https://wa.me/${settings.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-cocoa-950 hover:underline"
                    >
                      Chat on {settings.phoneDisplay || settings.phone}
                    </a>
                  </div>
                </li>

                {settings.instagramUrl && (
                  <li className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blush-200 flex items-center justify-center text-blush-900 shrink-0">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase tracking-wider text-cocoa-600 font-semibold">
                        Instagram
                      </span>
                      <a
                        href={settings.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-cocoa-950 hover:underline"
                      >
                        {settings.instagramHandle || "@happiee.cakez"}
                      </a>
                    </div>
                  </li>
                )}

                <li className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-cream-200 flex items-center justify-center text-cocoa-900 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-cocoa-600 font-semibold">
                      Kitchen Hours
                    </span>
                    <span className="font-medium text-cocoa-950">
                      {settings.operatingHours}
                    </span>
                  </div>
                </li>
              </ul>

              <div className="pt-2 space-y-2">
                <WhatsAppButton
                  sourcePage="contact_page"
                  size="md"
                  className="w-full justify-center"
                >
                  Chat on WhatsApp
                </WhatsAppButton>

                <WhatsAppBulkButton
                  sourcePage="contact_page"
                  size="md"
                  variant="subtle"
                  className="w-full justify-center"
                >
                  Enquire for Bulk / Events
                </WhatsAppBulkButton>
              </div>
            </div>

            {/* Note on Manual Orders */}
            <div className="bg-cream-100 rounded-2xl p-6 border border-cocoa-900/10 text-xs text-cocoa-800/85 space-y-2">
              <span className="font-serif text-sm font-semibold text-cocoa-950 block">
                No Accounts Required
              </span>
              <p>
                We believe in genuine, human communication. You never need to create an account or remember passwords. Simply reach out via WhatsApp with your requirements, and we&apos;ll confirm everything personally.
              </p>
            </div>
          </div>

          {/* Quick Message Form & FAQs */}
          <div className="lg:col-span-7 space-y-8">
            {/* Quick Enquiry Composer */}
            <div className="bg-cream-50 rounded-2xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft space-y-4">
              <h3 className="font-serif text-2xl text-cocoa-950 font-normal">
                Send a Quick WhatsApp Note
              </h3>
              <p className="text-xs text-cocoa-700/80">
                Compose a message below and it will open directly in WhatsApp with Happiee-Cakez.
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Priya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1">
                    What can we bake for you?
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about flavours you're interested in, celebration dates, or custom shapes..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                </div>

                <div className="pt-2">
                  <WhatsAppButton
                    customMessage={
                      name
                        ? `Hi Happiee-Cakez, my name is ${name}.\n\n${message || "I'd like to enquire about ordering brownies!"}`
                        : message || undefined
                    }
                    size="md"
                    className="w-full justify-center"
                  >
                    Open WhatsApp Chat &rarr;
                  </WhatsAppButton>
                </div>
              </div>
            </div>

            {/* Visible FAQs */}
            <div id="faqs" className="bg-cream-50 rounded-2xl p-6 sm:p-8 border border-cocoa-900/10 space-y-5 scroll-mt-24">
              <h3 className="font-serif text-xl text-cocoa-950 font-normal flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-cocoa-700" />
                <span>Frequently Asked Questions</span>
              </h3>

              <div className="space-y-4">
                {CONTACT_FAQS.map((faq, idx) => (
                  <div key={idx} className="border-b border-cocoa-900/10 pb-3 last:border-none last:pb-0">
                    <h4 className="font-serif text-sm font-semibold text-cocoa-950">
                      {faq.q}
                    </h4>
                    <p className="text-xs text-cocoa-800/80 mt-1 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </BakeryPageBackdrop>
  );
}
