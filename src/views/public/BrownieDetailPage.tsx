import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateProductSchema, generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { ProductCard } from "@/components/products/ProductCard";
import { NotFoundPage } from "./NotFoundPage";
import { ArrowRight, ChevronRight, Home, FolderTree } from "lucide-react";
import { products as fallbackProducts } from "@/data/products";
import { categories as fallbackCategories } from "@/data/categories";

export const BrownieDetailPage: React.FC = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data, loading } = useAppData();

  const products = data?.products || fallbackProducts;
  const categories = data?.categories || fallbackCategories;
  const activeOffers = data?.activeOffers || [];
  const settings = data?.settings;

  const product = useMemo(
    () => products.find((p) => p.slug === slug && p.active !== false),
    [products, slug]
  );

  const category = useMemo(
    () => categories.find((c) => c.slug === slug && c.active !== false),
    [categories, slug]
  );

  if (!loading && !product && !category) {
    return <NotFoundPage />;
  }

  if (product) {
    const relatedProducts = products
      .filter((p) => p.active !== false && p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 3);
    const productOffers = activeOffers.filter(
      (o) =>
        o.appliesToAll ||
        (o.applicableProductIds && o.applicableProductIds.includes(product.id))
    );

    const productSchema = settings ? generateProductSchema(product, settings) : null;
    const breadcrumbSchema = generateBreadcrumbSchema(
      [
        { name: "Home", url: "/" },
        { name: "Brownies", url: "/brownies" },
        ...(product.categoryName
          ? [{ name: product.categoryName, url: `/brownies/${product.categoryId || "classic"}` }]
          : []),
        { name: product.name, url: `/brownies/${product.slug}` },
      ],
      settings?.canonicalBaseUrl
    );

    return (
      <div className="py-10 md:py-16 bg-parchment-light min-h-screen">
        <SeoHead
          title={product.seoTitle || `${product.name} | ${settings?.brandName || "Happiee-Cakez"}`}
          description={product.seoDescription || product.shortDescription || product.description}
          path={`/brownies/${product.slug}`}
          canonicalBaseUrl={settings?.canonicalBaseUrl}
          ogImage={product.image}
          noindex={product.noindex}
        />
        {productSchema && <JsonLd schema={productSchema} />}
        <JsonLd schema={breadcrumbSchema} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-24">
          <nav aria-label="Breadcrumb" className="text-xs text-cocoa-700/80">
            <ol className="flex items-center flex-wrap gap-2">
              <li className="flex items-center gap-1.5">
                <Link to="/" className="hover:text-cocoa-950 flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li>
                <Link to="/brownies" className="hover:text-cocoa-950">
                  Brownies
                </Link>
              </li>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
              </li>
              <li className="font-semibold text-cocoa-950">{product.name}</li>
            </ol>
          </nav>

          <ProductDetailView product={product} activeOffer={productOffers[0]} />

          {relatedProducts.length > 0 && (
            <section className="space-y-6 pt-8 border-t border-cocoa-900/10">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-cocoa-950">
                You May Also Love
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {relatedProducts.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  if (category) {
    const categoryProducts = products.filter(
      (p) => p.active !== false && p.categoryId === category.id
    );
    const breadcrumbSchema = generateBreadcrumbSchema(
      [
        { name: "Home", url: "/" },
        { name: "Brownies", url: "/brownies" },
        { name: category.name, url: `/brownies/${category.slug}` },
      ],
      settings?.canonicalBaseUrl
    );

    return (
      <div className="bg-[#FBF9F5] min-h-screen py-10 md:py-16">
        <SeoHead
          title={`${category.name} | ${settings?.brandName || "Happiee-Cakez"}`}
          description={category.description || `Explore ${category.name} handcrafted brownies from Happiee-Cakez.`}
          path={`/brownies/${category.slug}`}
          canonicalBaseUrl={settings?.canonicalBaseUrl}
        />
        <JsonLd schema={breadcrumbSchema} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs text-cocoa-700/80 mb-8">
            <Link to="/" className="hover:text-cocoa-950 flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <Link to="/brownies" className="hover:text-cocoa-950">
              Brownies
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <span className="font-semibold text-cocoa-950">{category.name}</span>
          </nav>

          <header className="max-w-2xl mb-12 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-100 border border-cocoa-900/10 text-[11px] font-semibold uppercase tracking-wider text-cocoa-800">
              <FolderTree className="w-3.5 h-3.5 text-cocoa-700" />
              <span>Collection</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-cocoa-950 tracking-tight">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
                {category.description}
              </p>
            )}
          </header>

          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {categoryProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <div className="bg-cream-50 rounded-3xl p-12 text-center border border-cocoa-900/10 max-w-lg mx-auto">
              <p className="font-serif text-xl text-cocoa-950 mb-2">No brownies in this collection yet</p>
              <Link
                to="/brownies"
                className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full bg-cocoa-900 text-cream-50 text-xs font-semibold uppercase tracking-wider"
              >
                <span>Browse All Brownies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};
