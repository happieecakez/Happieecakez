import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug, getProducts, getCategories, getRelatedProducts } from "@/lib/data/products";
import { getOffersForProduct } from "@/lib/data/adminStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/Button";
import { ArrowRight, ChevronRight, Home, Sparkles, FolderTree } from "lucide-react";
import type { Metadata } from "next";
import { generateProductMetadata, generateCategoryMetadata } from "@/lib/seo/metadata";
import { generateProductSchema, generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

interface BrownieSlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const productSlugs = products.map((p) => ({ slug: p.slug }));
  const categorySlugs = categories.map((c) => ({ slug: c.slug }));
  return [...productSlugs, ...categorySlugs];
}

export async function generateMetadata({ params }: BrownieSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, allCategories, settings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSiteSettings(),
  ]);

  if (product) {
    return generateProductMetadata(product, settings);
  }

  const category = allCategories.find((c) => c.slug === slug && c.active !== false);
  if (category) {
    return generateCategoryMetadata(category, settings);
  }

  return {
    title: "Brownie Not Found | Happiee-Cakez",
    description: "The requested brownie or category could not be found.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function BrownieSlugPage({ params }: BrownieSlugPageProps) {
  const { slug } = await params;
  const [product, allCategories, settings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSiteSettings(),
  ]);

  // ==========================================
  // 1. PRODUCT DETAIL PAGE
  // ==========================================
  if (product) {
    const [relatedProducts, productOffers] = await Promise.all([
      getRelatedProducts(product.id, 3),
      getOffersForProduct(product.id),
    ]);

    const productSchema = generateProductSchema(product, settings);
    const breadcrumbSchema = generateBreadcrumbSchema(
      [
        { name: "Home", url: "/" },
        { name: "Brownies", url: "/brownies" },
        ...(product.categoryName
          ? [{ name: product.categoryName, url: `/brownies/${product.categoryId || "classic"}` }]
          : []),
        { name: product.name, url: `/brownies/${product.slug}` },
      ],
      settings.canonicalBaseUrl
    );

    return (
      <div className="py-10 md:py-16 bg-parchment-light min-h-screen">
        {/* Product & Breadcrumb JSON-LD */}
        <JsonLd schema={productSchema} />
        <JsonLd schema={breadcrumbSchema} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-24">
          {/* Accessible Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="text-xs text-cocoa-700/80">
            <ol className="flex items-center flex-wrap gap-2">
              <li className="flex items-center gap-1.5">
                <Link href="/" className="hover:text-cocoa-950 flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li>
                <Link href="/brownies" className="hover:text-cocoa-950">
                  Brownies
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li className="font-semibold text-cocoa-950 truncate max-w-[200px] sm:max-w-none" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>

          {/* Main Product Detail View */}
          <ProductDetailView product={product} activeOffer={productOffers[0]} />

          {/* "You May Also Like" Related Products */}
          {relatedProducts.length > 0 && (
            <section className="pt-10 border-t border-cocoa-900/10 space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest font-semibold text-cocoa-700 block">
                    More From the Kitchen
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal mt-1">
                    You May Also Like
                  </h2>
                </div>
                <Link
                  href="/brownies"
                  className="hidden sm:inline-flex items-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 group"
                >
                  <span>View All Brownies</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </section>
          )}

          {/* Custom Brownie CTA */}
          <section className="bg-cream-100/90 rounded-2xl p-8 sm:p-12 border-2 border-cocoa-900/15 text-center max-w-4xl mx-auto space-y-4">
            <Sparkles className="w-6 h-6 text-cocoa-800 mx-auto" />
            <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
              Looking for something made just for you?
            </h2>
            <p className="text-xs sm:text-sm text-cocoa-800/85 max-w-xl mx-auto leading-relaxed">
              Create a brownie around your flavour, size, letters or special occasion. From custom initials to party slabs, we personalize every detail.
            </p>
            <div className="pt-2">
              <Button href="/customize" variant="primary" size="md">
                Build Your Brownie
              </Button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. CATEGORY COLLECTION PAGE
  // ==========================================
  const category = allCategories.find((c) => c.slug === slug && c.active !== false);
  if (category) {
    const allProducts = await getProducts();
    const categoryProducts = allProducts.filter(
      (p) =>
        p.active !== false &&
        (p.categoryId === category.id ||
          p.category === category.slug ||
          (p.categoryId === "classic" && category.slug === "classic"))
    );

    const breadcrumbSchema = generateBreadcrumbSchema(
      [
        { name: "Home", url: "/" },
        { name: "Brownies", url: "/brownies" },
        { name: category.name, url: `/brownies/${category.slug}` },
      ],
      settings.canonicalBaseUrl
    );

    return (
      <div className="py-10 md:py-16 bg-parchment-light min-h-screen">
        <JsonLd schema={breadcrumbSchema} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="text-xs text-cocoa-700/80">
            <ol className="flex items-center flex-wrap gap-2">
              <li className="flex items-center gap-1.5">
                <Link href="/" className="hover:text-cocoa-950 flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li>
                <Link href="/brownies" className="hover:text-cocoa-950">
                  Brownies
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li className="font-semibold text-cocoa-950" aria-current="page">
                {category.name}
              </li>
            </ol>
          </nav>

          {/* Category Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-200/80 border border-cocoa-900/10 text-xs font-semibold uppercase tracking-wider text-cocoa-800">
              <FolderTree className="w-3.5 h-3.5" />
              <span>Brownie Collection</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-cocoa-800/85 text-base sm:text-lg leading-relaxed">
                {category.description}
              </p>
            )}
          </div>

          {/* Sibling Category Navigation Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-4">
            <Link
              href="/brownies"
              className="px-4 py-2 rounded-full text-xs font-medium bg-cream-100 border border-cocoa-900/10 text-cocoa-800 hover:bg-cream-200 transition-colors"
            >
              All Brownies
            </Link>
            {allCategories
              .filter((c) => c.active !== false)
              .map((c) => {
                const isCurrent = c.slug === category.slug;
                return (
                  <Link
                    key={c.id}
                    href={`/brownies/${c.slug}`}
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                      isCurrent
                        ? "bg-cocoa-900 text-cream-50 shadow-soft"
                        : "bg-cream-100 border border-cocoa-900/10 text-cocoa-800 hover:bg-cream-200"
                    }`}
                  >
                    {c.name}
                  </Link>
                );
              })}
          </div>

          {/* Products Grid */}
          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {categoryProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div className="bg-cream-50 rounded-2xl p-12 text-center max-w-lg mx-auto border border-cocoa-900/10 space-y-4">
              <p className="font-serif text-lg text-cocoa-950">
                Fresh batches coming soon to this collection.
              </p>
              <Link
                href="/brownies"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700"
              >
                <span>Browse All Available Brownies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Bespoke Customizer Teaser */}
          <div className="bg-cream-100 rounded-2xl p-8 sm:p-12 border-2 border-cocoa-900/15 text-center max-w-4xl mx-auto space-y-4 mt-12">
            <Sparkles className="w-6 h-6 text-cocoa-800 mx-auto" />
            <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
              Want a custom shape or flavour in this style?
            </h2>
            <p className="text-xs sm:text-sm text-cocoa-800/85 max-w-xl mx-auto leading-relaxed">
              Order personalized letter, number, or assorted slab brownies made fresh to your exact instructions.
            </p>
            <div className="pt-2">
              <Button href="/customize" variant="primary" size="md">
                Customize Your Brownie
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 3. NEITHER PRODUCT NOR CATEGORY FOUND
  // ==========================================
  notFound();
}
