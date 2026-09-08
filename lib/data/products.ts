import { Product, Category, ProductFilterOptions } from "@/types/product";
import { getAdminProducts, getAdminCategories } from "./adminStore";

/**
 * Public Data Repository.
 * Dynamically queries active products and categories from the centralized admin store,
 * reflecting any admin dashboard creations, updates, or deactivations in real time.
 */

export async function getCategories(): Promise<Category[]> {
  const all = await getAdminCategories();
  return all.filter((c) => c.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const all = await getAdminCategories();
  const found = all.find((c) => c.id === id && c.active !== false);
  return found || null;
}

export async function getProducts(filters?: ProductFilterOptions): Promise<Product[]> {
  const allProducts = await getAdminProducts();
  let result = allProducts.filter((p) => p.active !== false);

  if (filters?.categoryId && filters.categoryId !== "all") {
    result = result.filter((p) => p.categoryId === filters.categoryId);
  }

  if (filters?.egglessOnly) {
    result = result.filter((p) => p.egglessAvailable === true);
  }

  if (filters?.customizableOnly) {
    result = result.filter((p) => p.customizable === true);
  }

  if (filters?.searchQuery) {
    const q = filters.searchQuery.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
        (p.flavours && p.flavours.some((f) => f.toLowerCase().includes(q))) ||
        (p.flavourNotes && p.flavourNotes.some((f) => f.toLowerCase().includes(q))) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(q))
    );
  }

  if (filters?.sortBy === "name-asc") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters?.sortBy === "name-desc") {
    result.sort((a, b) => b.name.localeCompare(a.name));
  } else {
    // Default: by sortOrder / featured
    result.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  return result;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const allProducts = await getAdminProducts();
  const found = allProducts.find((p) => p.slug === slug && p.active !== false);
  return found || null;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const allProducts = await getAdminProducts();
  return allProducts
    .filter((p) => p.active !== false && p.featured === true)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  const allProducts = await getAdminProducts();
  return allProducts
    .filter((p) => p.active !== false && p.categoryId === categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getRelatedProducts(productId: string, limit = 4): Promise<Product[]> {
  const allProducts = await getAdminProducts();
  const current = allProducts.find((p) => p.id === productId);
  if (!current) return [];

  // Same category first, excluding current product
  const sameCategory = allProducts.filter(
    (p) => p.active !== false && p.id !== productId && p.categoryId === current.categoryId
  );

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  // If fewer than limit, backfill with featured products
  const others = allProducts.filter(
    (p) =>
      p.active !== false &&
      p.id !== productId &&
      p.categoryId !== current.categoryId
  );

  return [...sameCategory, ...others].slice(0, limit);
}

export async function searchProducts(query: string, filters?: ProductFilterOptions): Promise<Product[]> {
  return getProducts({ ...filters, searchQuery: query });
}
