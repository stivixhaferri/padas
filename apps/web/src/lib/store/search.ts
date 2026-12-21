import type { Product } from "./types";

/** Lower-cases and drops accents, so "cardigan" matches "Cárdigan". */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Every word of the query must appear in the product's keywords. */
export function searchProducts(products: Product[], query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return products.filter((p) => words.every((w) => p.keywords.includes(w)));
}
