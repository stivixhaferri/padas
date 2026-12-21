import "server-only";

import { canShowInStore, parseFields, readText, type FieldDef } from "@shop-app/api/cms/fields";
import { getType, listPublished } from "@shop-app/db/cms";
import { unstable_cache } from "next/cache";
import { cache } from "react";

import type { Locale } from "@/i18n/config";
import { formatDate, formatPrice } from "@/i18n/format";

import { normalize } from "./search";
import type { Article, Category, Collection, Product, TextPage, Topic } from "./types";

/** Published content. The tag is expired by every save in the dashboard (`CMS_TAG`). */
const load = unstable_cache(
  async () => {
    const [entries, products] = await Promise.all([listPublished(), getType("products")]);
    if (!products) throw new Error("The CMS is empty. Run `bun run cms:seed` in apps/web");
    return { entries, productFields: parseFields(products.fields) };
  },
  ["store-content"],
  { tags: ["cms"] },
);

type Data = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const list = <T = string>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

function detailValue(f: FieldDef, value: unknown, locale: Locale): string {
  if (value === null || value === undefined) return "";
  switch (f.type) {
    case "price":
      return formatPrice(num(value), locale);
    case "number":
      return new Intl.NumberFormat(locale).format(num(value));
    case "date":
      return formatDate(str(value), locale);
    case "boolean":
      return value ? "✓" : "";
    case "tags":
    case "select":
      return Array.isArray(value) ? value.join(", ") : str(value);
    default:
      return readText(value, locale);
  }
}

/** All storefront content in one language. */
export const getStore = cache(async (locale: Locale) => {
  const { entries, productFields } = await load();
  const of = (type: string) => entries.filter((e) => e.type === type);
  const slugs = new Map(entries.map((e) => [e.id, e.slug]));
  const text = (v: unknown) => readText(v, locale);
  const position = (d: Data) => str(d.imagePosition) || undefined;

  const categories = of("categories").map(
    ({ slug, data: d }): Category => ({
      slug,
      name: text(d.name),
      plural: text(d.plural),
      title: text(d.title),
      description: text(d.description),
      image: str(d.image),
      position: position(d),
      showInMenu: d.showInMenu === true,
    }),
  );
  const collections = of("collections").map(
    ({ slug, data: d }): Collection => ({
      slug,
      name: text(d.name),
      hero: text(d.hero),
      title: text(d.title),
      description: text(d.description),
      image: str(d.image),
      position: position(d),
      menuImage: str(d.menuImage) || null,
      showInMenu: d.showInMenu === true,
    }),
  );
  const englishCategory = new Map(of("categories").map((c) => [c.slug, readText(c.data.name)]));

  const detailFields = productFields.filter((f) => f.showInStore && !f.locked && canShowInStore(f.type));
  const ranked = of("products").map(({ slug, data: d }) => {
    const category = slugs.get(str(d.category)) ?? "";
    const local = categories.find((c) => c.slug === category);
    const colors = list<Data>(d.colors).map((c) => ({
      name: readText(c.name),
      label: text(c.name),
      hex: str(c.hex),
      images: list(c.images),
    }));
    const price = num(d.price);
    const compareAt = num(d.compareAt);
    const product: Product = {
      slug,
      name: text(d.name),
      description: text(d.description),
      price,
      compareAt: compareAt > price ? compareAt : null,
      category,
      collections: list(d.collections).flatMap((id) => slugs.get(id) ?? []),
      sizes: list(d.sizes),
      stock: num(d.stock),
      colors,
      details: detailFields.flatMap((f) => {
        const value = detailValue(f, d[f.key], locale);
        return value ? [{ label: readText(f.storeLabel, locale) || f.label, value }] : [];
      }),
      keywords: normalize(
        [
          readText(d.name),
          readText(d.description),
          englishCategory.get(category),
          text(d.name),
          text(d.description),
          local?.name,
          local?.plural,
          ...colors.flatMap((c) => [c.name, c.label]),
        ].join(" "),
      ),
    };
    return { product, rank: typeof d.rank === "number" ? d.rank : Infinity };
  });
  const products = ranked.map((r) => r.product);
  const byRank = [...ranked].sort((a, b) => (a.rank === b.rank ? 0 : a.rank - b.rank)).map((r) => r.product);

  const topics = of("topics").map(({ slug, data }): Topic => ({ slug, name: text(data.name) }));
  const articles = of("posts")
    .map(({ slug, data: d }) => ({
      iso: str(d.date),
      article: {
        slug,
        topic: topics.find((t) => t.slug === slugs.get(str(d.topic))) ?? { slug: "", name: "" },
        title: text(d.title),
        excerpt: text(d.excerpt),
        date: formatDate(str(d.date), locale),
        image: str(d.image),
        position: position(d),
        body: text(d.body),
      } satisfies Article,
    }))
    .sort((a, b) => b.iso.localeCompare(a.iso))
    .map((a): Article => a.article);
  const pages = of("pages").map(
    ({ slug, data: d }): TextPage => ({
      slug,
      title: text(d.title),
      excerpt: text(d.excerpt),
      body: text(d.body),
      showInFooter: d.showInFooter === true,
    }),
  );

  return {
    products,
    categories,
    collections,
    topics,
    articles,
    pages,
    /** Products of a collection in popularity order. */
    inCollection: (slug: string) => byRank.filter((p) => p.collections.includes(slug)),
  };
});
export type Store = Awaited<ReturnType<typeof getStore>>;
