"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/provider";

import { useCatalog } from "./catalog-provider";
import { ProductCarousel } from "./product-carousel";
import { Tabs } from "./tabs";

export function BestSellers() {
  const { t } = useI18n();
  const { bestSellers, categories } = useCatalog();
  const [tab, setTab] = useState("all");
  const items = tab === "all" ? bestSellers : bestSellers.filter((p) => p.category === tab);
  return (
    <>
      <Tabs
        tabs={[{ value: "all", label: t.common.all }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]}
        value={tab}
        onChange={setTab}
        className="mt-9 tab:mt-12"
      />
      <ProductCarousel
        key={tab}
        products={items}
        perView={4}
        viewMore="/shop/collection/best-sellers"
        className="mt-6 tab:mt-2 desk:mt-0"
      />
    </>
  );
}
