import React from "react";
import Link from "next/link";
import { occasionList } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowRight } from "lucide-react";
import { OccasionsSectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface OccasionsSectionProps {
  data?: OccasionsSectionData;
}

export const OccasionsSection: React.FC<OccasionsSectionProps> = ({ data }) => {
  const eyebrow = data?.eyebrow ?? "Special Gatherings";
  const title = data?.title ?? "Made for the Moment.";
  const description =
    data?.description ??
    "Whether celebrating a once-a-year milestone or honouring an ordinary sweet craving, there is a handmade brownie crafted for every occasion.";

  // If CMS items are available, map them, otherwise use fallback occasionList
  const items = data?.items?.length
    ? data.items.filter((it) => it.active !== false)
    : occasionList.map((occ) => ({
        id: occ.id,
        title: occ.title,
        subtitle: occ.subtitle,
        description: occ.description,
        image: occ.imageUrl,
        link: occ.recommendedCategory === "custom" ? "/customize" : "/brownies",
        active: true,
        sortOrder: 1,
      }));

  return (
    <section className="py-16 md:py-24 bg-parchment-light border-b border-cocoa-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {items.map((occasion) => (
            <div
              key={occasion.id}
              className="group relative bg-cream-50 rounded-2xl overflow-hidden border border-cocoa-900/10 hover:shadow-boutique transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image Frame with crop & zoom effect */}
              <div className="relative aspect-[16/10] overflow-hidden bg-cream-200">
                <BoutiqueImage
                  src={occasion.image}
                  alt={occasion.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity pointer-events-none" />
                <span className="absolute bottom-3 left-4 text-xs font-medium text-cream-100 uppercase tracking-widest">
                  {occasion.subtitle}
                </span>
              </div>

              {/* Text Content */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-2xl text-cocoa-950 font-normal group-hover:text-cocoa-800 transition-colors">
                    {occasion.title}
                  </h3>
                  <p className="text-sm text-cocoa-800/80 mt-2 leading-relaxed">
                    {occasion.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-cocoa-900/10 flex items-center justify-between">
                  <Link
                    href={occasion.link || "/brownies"}
                    className="text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 inline-flex items-center group-hover:underline underline-offset-4"
                  >
                    <span>Enquire for {occasion.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
