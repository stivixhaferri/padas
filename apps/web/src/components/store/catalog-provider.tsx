"use client";

import { createContext, use, useMemo, type ReactNode } from "react";

import type { Category, Collection, Product } from "@/lib/store/types";

type Catalog = {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  /** Slugs of the best sellers, most popular first. */
  bestSellers: string[];
};
const CatalogContext = createContext<Catalog | null>(null);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

/** Products, categories and collections in the current language, for client components. */
export function useCatalog() {
  const catalog = use(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return useMemo(() => {
    const bySlug = new Map(catalog.products.map((p) => [p.slug, p]));
    /** Skips products that were removed or unpublished since. */
    const pick = (slugs: string[]) => slugs.flatMap((s) => bySlug.get(s) ?? []);
    return { ...catalog, pick, bestSellers: pick(catalog.bestSellers) };
  }, [catalog]);
}
