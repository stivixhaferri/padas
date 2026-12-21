import type { Metadata } from "next";

import { ProductListing } from "@/components/store/product-listing";
import { PageHero } from "@/components/store/sections";
import { fill } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { categories } from "@/lib/store/catalog";
import { getStore } from "@/lib/store/data";
import { searchProducts } from "@/lib/store/search";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getI18n(params);
  return { title: t.common.search, robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale, t } = await getI18n(params);
  const { products } = await getStore(locale);
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const count = searchProducts(products, query).length;
  const hero = categories[0];
  const copy = t.categoryPages.all;
  return (
    <>
      <PageHero
        image={hero.image}
        position={hero.position}
        title={
          query ? fill(count === 1 ? t.listing.resultOne : t.listing.resultMany, { n: count, q: query }) : copy.title
        }
        text={copy.description}
      />
      <div className="wrap pt-14 pb-[68px] desk:pt-[120px] desk:pb-[84px]">
        <ProductListing key={query} products={products} facets={["type", "collection"]} initialQuery={query} />
      </div>
    </>
  );
}
