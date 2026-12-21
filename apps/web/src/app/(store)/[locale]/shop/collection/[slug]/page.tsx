import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductListing } from "@/components/store/product-listing";
import { Reveal } from "@/components/store/reveal";
import { PageHero } from "@/components/store/sections";
import { SectionTitle, StoreLink } from "@/components/store/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { collections as builtIn } from "@/lib/store/catalog";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = async () => [
  { slug: "all" },
  ...(await getStore("en")).collections.map(({ slug }) => ({ slug })),
];

const find = async ({ params }: Props) => {
  const { slug } = await params;
  const { locale, t } = await getI18n(params);
  const { products, collections } = await getStore(locale);
  // "all" lists every product and is part of the app, not the CMS.
  if (slug === "all") {
    const copy = t.collectionPages.all;
    return { ...builtIn[0], ...copy, name: copy.label, items: products, locale, t };
  }
  const page = collections.find((c) => c.slug === slug) ?? notFound();
  const items = products.filter((p) => p.collections.includes(slug));
  return { ...page, items, locale, t };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return pageMetadata(c.locale, `/shop/collection/${c.slug}`, { title: c.hero, description: c.description });
}

export default async function CollectionPage(props: Props) {
  const c = await find(props);
  return (
    <>
      <PageHero align="bottom" image={c.image} position={c.position} title={c.hero} />
      <div className="wrap pt-14 pb-[68px] desk:pt-[120px] desk:pb-[84px]">
        <nav aria-label={c.t.common.breadcrumb} className="text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">
          <StoreLink href="/" className="hover:text-ink">
            {c.t.common.home}
          </StoreLink>{" "}
          &gt; <span className="text-ink">{c.name}</span>
        </nav>
        <Reveal>
          <SectionTitle title={c.title} className="mt-4" />
          <p className="t-body mt-3 mb-10 max-w-[500px] text-soft desk:mb-16">{c.description}</p>
        </Reveal>
        <ProductListing products={c.items} facets={["type"]} />
      </div>
    </>
  );
}
