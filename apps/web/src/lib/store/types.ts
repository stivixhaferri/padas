/** Storefront content, already in the visitor's language. Built from the CMS in `data.ts`. */
export type ProductColor = {
  /** English name: identifies the colour in carts, whatever the language. */
  name: string;
  label: string;
  hex: string;
  images: string[];
};
export type Product = {
  slug: string;
  name: string;
  description: string;
  price: number;
  /** Only set when it is higher than `price`. */
  compareAt: number | null;
  /** Category slug. */
  category: string;
  collections: string[];
  sizes: string[];
  stock: number;
  colors: ProductColor[];
  /** Fields added in the dashboard and marked "show on product page". */
  details: { label: string; value: string }[];
  /** Normalized text to search in, in the current language and English. */
  keywords: string;
};
export type Category = {
  slug: string;
  name: string;
  plural: string;
  title: string;
  description: string;
  image: string;
  position?: string;
  showInMenu: boolean;
};
export type Collection = Omit<Category, "plural"> & { hero: string; menuImage: string | null };
export type Topic = { slug: string; name: string };
export type Article = {
  slug: string;
  topic: Topic;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  position?: string;
  body: string;
};
export type TextPage = { slug: string; title: string; excerpt: string; body: string; showInFooter: boolean };

export const isNew = (p: Product) => p.collections.includes("new-arrivals");
export const discount = (p: Product) => (p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0);
