export interface HeroSectionData {
  active: boolean;
  sortOrder: number;
  badgeText?: string;
  heading: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  image: string;
  imageAlt: string;
}

export interface SignatureSectionData {
  active: boolean;
  sortOrder: number;
  eyebrow?: string;
  title: string;
  description: string;
  productIds: string[];
}

export interface CollectionSectionData {
  active: boolean;
  sortOrder: number;
  eyebrow?: string;
  title: string;
  description: string;
}

export interface CustomizationSectionData {
  active: boolean;
  sortOrder: number;
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  imageAlt: string;
  noticeText?: string;
}

export interface OccasionItemData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  link: string;
  active: boolean;
  sortOrder: number;
}

export interface OccasionsSectionData {
  active: boolean;
  sortOrder: number;
  eyebrow?: string;
  title: string;
  description: string;
  items: OccasionItemData[];
}

export interface WhyUsItemData {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface WhyUsSectionData {
  active: boolean;
  sortOrder: number;
  eyebrow?: string;
  title: string;
  description: string;
  items: WhyUsItemData[];
}

export interface BrandStorySectionData {
  active: boolean;
  sortOrder: number;
  tagline?: string;
  title: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
}

export interface OfferSectionData {
  active: boolean;
  sortOrder: number;
  headingOverride?: string;
  descriptionOverride?: string;
}

export interface InstagramItemData {
  id: string;
  image: string;
  alt: string;
  caption?: string;
  postUrl?: string;
  active: boolean;
  sortOrder: number;
}

export interface InstagramSectionData {
  active: boolean;
  sortOrder: number;
  eyebrow?: string;
  title: string;
  description: string;
  items: InstagramItemData[];
}

export interface WhatsAppCTASectionData {
  active: boolean;
  sortOrder: number;
  badgeText?: string;
  title: string;
  description: string;
  ctaText: string;
}

export interface HomepageData {
  hero: HeroSectionData;
  signature: SignatureSectionData;
  collection: CollectionSectionData;
  customization: CustomizationSectionData;
  occasions: OccasionsSectionData;
  whyUs: WhyUsSectionData;
  story: BrandStorySectionData;
  offer: OfferSectionData;
  instagram: InstagramSectionData;
  whatsappCta: WhatsAppCTASectionData;
  updatedAt?: string;
}
