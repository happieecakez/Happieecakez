import React from "react";
import { Instagram, ArrowUpRight } from "lucide-react";
import { siteSettings } from "@/data/settings";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InstagramSectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface InstagramSectionProps {
  data?: InstagramSectionData;
}

export const InstagramSection: React.FC<InstagramSectionProps> = ({ data }) => {
  const eyebrow = data?.eyebrow ?? "Follow the Sweetness";
  const title = data?.title ?? "Follow the Happiness";
  const description =
    data?.description ??
    "Behind-the-scenes bakes, fresh batch announcements, and celebration moments from our kitchen.";

  const items = data?.items?.length
    ? data.items.filter((it) => it.active !== false)
    : [
        {
          id: "post-1",
          image:
            "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=600&q=80",
          alt: "Happiee-Cakez assorted brownie gift box tied with ribbon",
          caption: "Freshly packed weekend boxes heading out to chocolate lovers 🍫✨",
        },
        {
          id: "post-2",
          image:
            "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
          alt: "Brownie bites being dipped into warm chocolate ganache",
          caption: "Mini bites with warm dip. Dip, bite, repeat. Available in tubs for parties!",
        },
        {
          id: "post-3",
          image:
            "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80",
          alt: "Classic fudge brownie with signature crinkle crust",
          caption: "That crinkly paper-thin top. Baked slow with 100% pure couverture.",
        },
        {
          id: "post-4",
          image:
            "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=600&q=80",
          alt: "Custom birthday number brownie slab decorated with chocolate drops",
          caption: "Milestone birthdays deserve extra sweetness. Pre-order custom letters & numbers.",
        },
      ];

  return (
    <section className="py-16 md:py-24 bg-parchment-light border-b border-cocoa-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            align="left"
            showDivider={false}
          />

          <a
            href={siteSettings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-cream-100 hover:bg-cream-200 text-cocoa-950 font-medium px-5 py-2.5 rounded-full border border-cocoa-900/15 shadow-soft transition-colors text-sm self-start md:self-auto"
          >
            <Instagram className="w-4 h-4 text-cocoa-800" />
            <span>Follow {siteSettings.instagramHandle}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-cocoa-700" />
          </a>
        </div>

        {/* Tasteful Instagram Grid Previews */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((post) => (
            <a
              key={post.id}
              href={siteSettings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-xl overflow-hidden bg-cream-200 border border-cocoa-900/10 shadow-soft"
              aria-label={`View Instagram post: ${post.caption || post.alt}`}
            >
              <BoutiqueImage
                src={post.image}
                alt={post.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-cocoa-950/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-between text-cream-50">
                <div className="self-end">
                  <Instagram className="w-5 h-5 text-blush-300" />
                </div>
                <p className="text-xs line-clamp-3 text-cream-100 leading-relaxed">
                  {post.caption || post.alt}
                </p>
                <span className="text-[10px] uppercase tracking-wider text-cream-300">
                  View on Instagram &rarr;
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-cocoa-700/70">
            Tag us in your brownie moments using{" "}
            <strong className="font-semibold text-cocoa-950">#HappieeCakez</strong>
          </p>
        </div>
      </div>
    </section>
  );
};
