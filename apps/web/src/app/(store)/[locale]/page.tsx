import { BestSellers } from "@/components/store/best-sellers";
import { HomeHero } from "@/components/store/home-hero";
import type { Metadata } from "next";

import { AsteriskIcon } from "@/components/store/icons";
import { ProductCard } from "@/components/store/product-card";
import { ProductCarousel } from "@/components/store/product-carousel";
import { Reveal } from "@/components/store/reveal";
import { Confidence, JournalSection, Testimonials } from "@/components/store/sections";
import { CoverImage, Marquee, PillLink, RiseWords, SectionTitle, StoreLink } from "@/components/store/ui";
import { VideoShowcase } from "@/components/store/video-showcase";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getStore } from "@/lib/store/data";
import { cn } from "@/lib/utils";

// Image boxes are hand-placed crops: left/top/size for mobile, then from `tab` up.
const audiences = [
  {
    href: "/shop/collection/men",
    image: "9q82g77mrfSql5xHEzQZtflbLwM",
    card: "desk:row-span-2",
    crop: "left-1 top-[136px] h-[908px] w-[553px] tab:left-auto tab:right-0 tab:top-[49px] tab:h-[817px] tab:w-[459px] desk:left-[170px] desk:right-auto",
  },
  {
    href: "/shop/collection/women",
    image: "n0tMygktpfAXrgdpTtmqc1YM",
    card: "",
    crop: "left-3 top-[155px] h-[779px] w-[548px] tab:left-[178px] tab:-top-[77px] tab:h-[903px] tab:w-[636px]",
  },
  {
    href: "/shop/collection/kid",
    image: "Uh6EaLvWKrNBGbIQjRiRxM5l5o",
    card: "",
    crop: "left-[118px] top-[145px] h-[420px] w-[316px] tab:left-auto tab:right-9 tab:top-0 tab:h-[449px] tab:w-[338px]",
  },
];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await getI18n(params);
  return pageMetadata(locale, "/", {});
}

export default async function HomePage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const store = await getStore(locale);
  const newArrivals = store.inCollection("new-arrivals");
  const seasonal = store.inCollection("seasonal-drop").slice(0, 4);
  const title = (slug: "seasonal-drop" | "best-sellers") =>
    store.collections.find((c) => c.slug === slug)?.title ?? t.collectionPages[slug].title;
  return (
    <>
      <HomeHero />

      <section className="wrap section-y">
        <Reveal>
          <SectionTitle title={t.home.newArrivals} />
        </Reveal>
        <ProductCarousel
          products={newArrivals}
          perView={3}
          showNew
          viewMore="/shop/collection/new-arrivals"
          className="hidden tab:flex"
        />
        <ul className="mt-8 grid gap-5 tab:hidden">
          {newArrivals.slice(0, 4).map((p) => (
            <li key={p.slug}>
              <Reveal>
                <ProductCard product={p} showDiscount showNew />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <Marquee duration={30} gap={40} className="py-[34px] text-ink">
        {[...t.ticker, ...t.ticker].map((text, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-gs text-4xl leading-none font-medium tracking-[-0.03em] whitespace-nowrap tab:text-[58px]"
          >
            {text}
            <AsteriskIcon className="animate-spin-slow size-7 tab:size-11" />
          </span>
        ))}
      </Marquee>

      <section className="section-y mx-auto grid max-w-[1360px] desk:grid-cols-[612fr_748fr]">
        <Reveal variant="clip" className="relative h-[364px] overflow-hidden tab:h-[560px] desk:h-auto">
          <CoverImage
            src="/store/images/ByGfDK8Bl6vq3Vkc5uagKWlM4.webp"
            sizes="(min-width: 1200px) 612px, 100vw"
          />
          <div className="absolute inset-0 flex flex-col items-start gap-5 p-6 pt-[22px] text-white">
            <h2 className="text-[40px] leading-none tracking-[-0.03em] tab:max-w-[330px] tab:text-[64px]">
              <RiseWords text={title("seasonal-drop")} />
            </h2>
            <PillLink tone="light" href="/shop/category/all">
              {t.common.shopNow}
            </PillLink>
          </div>
        </Reveal>
        <Reveal as="ul" variant="stagger" className="grid grid-cols-2 gap-px bg-black/8 p-px">
          {seasonal.map((p) => (
            <li key={p.slug} className="min-w-0">
              <ProductCard product={p} flat showDiscount sizes="(min-width: 1200px) 374px, 50vw" />
            </li>
          ))}
        </Reveal>
      </section>

      <section className="wrap section-y">
        <Reveal>
          <SectionTitle title={t.home.shopByCategories} />
        </Reveal>
        <Reveal variant="stagger" className="mt-10 grid gap-2.5 tab:auto-rows-[360px] tab:mt-14 desk:grid-cols-[563fr_688fr]">
          {audiences.map((a, i) => (
            <StoreLink
              key={a.href}
              href={a.href}
              className={cn(
                "group relative block h-[470px] overflow-hidden rounded-xl bg-mist p-6 tab:h-auto tab:p-9",
                a.card,
              )}
            >
              <span className={cn("absolute max-w-none", a.crop)}>
                <CoverImage
                  src={`/store/images/${a.image}.webp`}
                  sizes="640px"
                  className="transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </span>
              <span className="relative block text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">
                {t.home.audiences[i]!.label}
              </span>
              <h3 className="relative mt-3 max-w-[290px] text-[36px] leading-[1.05] tracking-[-0.03em] hyphens-auto tab:mt-4 tab:max-w-[300px] tab:text-[40px] tab:leading-[1.1]">
                {t.home.audiences[i]!.title}
              </h3>
              <span className="relative mt-5 inline-flex h-[39px] tab:mt-7 items-center rounded-full bg-ink px-[18px] text-base text-white transition-opacity group-hover:opacity-85">
                {t.common.shopNow}
              </span>
            </StoreLink>
          ))}
        </Reveal>
      </section>

      <VideoShowcase />

      <section className="wrap section-y">
        <Reveal>
          <SectionTitle title={title("best-sellers")} />
        </Reveal>
        <BestSellers />
      </section>

      <Confidence t={t} />
      <Testimonials t={t} />
      <JournalSection
        t={t}
        title={t.home.journalTitle}
        text={t.home.journalText}
        articles={store.articles.slice(0, 3)}
      />
    </>
  );
}
