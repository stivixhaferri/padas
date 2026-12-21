"use client";

import { useState } from "react";

import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { useWishlist } from "@/lib/store/state";

import { useCatalog } from "./catalog-provider";
import { HeartIcon } from "./icons";
import { ProductCard } from "./product-card";
import { sortProducts, SortSelect, type SortKey } from "./sort-select";
import { PillLink } from "./ui";

export function WishlistView() {
  const { t, locale } = useI18n();
  const { pick, bestSellers } = useCatalog();
  const [sort, setSort] = useState<SortKey>("relevance");
  const items = sortProducts(pick(useWishlist()), sort, (a, b) => a.name.localeCompare(b.name, locale), bestSellers);
  return (
    <section className="mx-auto max-w-[1200px] px-5 pt-14 pb-[68px] desk:pt-[120px] desk:pb-[84px]">
      <div className="flex items-center justify-between">
        <p className="t-body text-soft" aria-live="polite">
          {items.length ? fill(t.wishlist.total, { n: items.length }) : t.wishlist.none}
        </p>
        {items.length > 0 && <SortSelect value={sort} onChange={setSort} />}
      </div>
      {items.length ? (
        <ul className="mt-8 grid gap-5 tab:grid-cols-2 tab:gap-4 desk:grid-cols-3 desk:gap-y-6">
          {items.map((p) => (
            <li key={p.slug} className="animate-rise">
              <ProductCard product={p} showDiscount />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center py-20 text-center">
          <HeartIcon className="size-[100px] text-ink/20" />
          <h2 className="mt-6 text-[28px] leading-[1.2] tracking-[-0.03em] tab:text-[32px]">{t.wishlist.emptyTitle}</h2>
          <p className="t-body mt-3 max-w-[480px] text-soft">
            {t.wishlist.emptyText}
          </p>
          <PillLink href="/shop/collection/all" className="mt-7">
            {t.common.shopNow}
          </PillLink>
        </div>
      )}
    </section>
  );
}
