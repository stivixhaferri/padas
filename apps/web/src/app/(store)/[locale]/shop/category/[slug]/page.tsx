import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductListing } from "@/components/store/product-listing";
import { PageHero } from "@/components/store/sections";
import { getI18n, pageMetadata } from "@/i18n/server";
import { categories as builtIn } from "@/lib/store/catalog";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = async () => [
  { slug: "all" },
  ...(await getStore("en")).categories.map(({ slug }) => ({ slug })),
];

const find = async ({ params }: Props) => {
  const { slug } = await params;
  const { locale, t } = await getI18n(params);
  const { products, categories } = await getStore(locale);
  // "all" lists every product and is part of the app, not the CMS.
  if (slug === "all") {
    const copy = t.categoryPages.all;
    return { ...builtIn[0], ...copy, items: products, locale, t };
  }
  const page = categories.find((c) => c.slug === slug) ?? notFound();
  const items = products.filter((p) => p.category === slug);
  return { ...page, items, locale, t };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return pageMetadata(c.locale, `/shop/category/${c.slug}`, { title: c.title, description: c.description });
}

export default async function CategoryPage(props: Props) {
  const c = await find(props);
  return (
    <>
      <PageHero image={c.image} position={c.position} title={c.title} text={c.description} />
      <div className="wrap pt-14 pb-[68px] desk:pt-[120px] desk:pb-[84px]">
        <ProductListing products={c.items} facets={["collection"]} />
      </div>
    </>
  );
}
