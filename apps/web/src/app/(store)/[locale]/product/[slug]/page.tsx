import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductCarousel } from "@/components/store/product-carousel";
import { ProductView } from "@/components/store/product-view";
import { Reveal } from "@/components/store/reveal";
import { Confidence } from "@/components/store/sections";
import { SectionTitle, StoreLink } from "@/components/store/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = async () => (await getStore("en")).products.map(({ slug }) => ({ slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  const { locale, t } = await getI18n(params);
  const store = await getStore(locale);
  const product = store.products.find((p) => p.slug === slug) ?? notFound();
  return { product, store, locale, t };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { product, locale } = await find(props);
  const { name, description } = product;
  return pageMetadata(locale, `/product/${product.slug}`, {
    title: name,
    description,
    openGraph: { images: [product.colors[0]!.images[0]!] },
  });
}

export default async function ProductPage(props: Props) {
  const { product, store, t } = await find(props);
  const category = store.categories.find((c) => c.slug === product.category);
  return (
    <>
      <div className="wrap pt-[110px] pb-[68px] desk:pt-[147px] desk:pb-[84px]">
        <nav
          aria-label={t.common.breadcrumb}
          className="mb-6 text-sm leading-[1.2] tracking-[-0.02em] text-soft tab:text-base desk:mb-8"
        >
          <StoreLink href="/" className="hover:text-ink">
            {t.common.home}
          </StoreLink>{" "}
          &gt;{" "}
          <StoreLink href="/shop/collection/all" className="hover:text-ink">
            {t.common.product}
          </StoreLink>{" "}
          &gt;{" "}
          {category && (
            <StoreLink href={`/shop/category/${category.slug}`} className="text-ink">
              {category.name}
            </StoreLink>
          )}
        </nav>
        <ProductView key={product.slug} product={product} />
      </div>
      <Confidence t={t} />
      <section className="wrap section-y">
        <Reveal>
          <SectionTitle
            title={t.product.relatedTitle}
            text={t.product.relatedText}
          />
        </Reveal>
        <ProductCarousel
          products={store.inCollection("best-sellers").filter((p) => p !== product)}
          perView={4}
          className="mt-8 tab:mt-4"
        />
      </section>
    </>
  );
}
