"use client";

import { useState, type ReactNode } from "react";

import { fill } from "@/i18n/format";
import type { Messages } from "@/i18n/messages/en";
import { useI18n } from "@/i18n/provider";
import { searchProducts } from "@/lib/store/search";
import type { Product } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { useCatalog } from "./catalog-provider";
import { Drawer } from "./drawer";
import { ChevronIcon, CloseIcon, FilterIcon, SearchIcon } from "./icons";
import { ProductCard } from "./product-card";
import { sortProducts, SortSelect, type SortKey } from "./sort-select";

type Facet = "type" | "collection" | "size" | "color" | "price";
type Filters = Record<Facet, string[]>;
const none: Filters = { type: [], collection: [], size: [], color: [], price: [] };

type PriceRange = keyof Messages["listing"]["prices"];
const prices: Record<PriceRange, (n: number) => boolean> = {
  under50: (n) => n < 50,
  from50to100: (n) => n >= 50 && n < 100,
  from100to200: (n) => n >= 100 && n <= 200,
  over200: (n) => n > 200,
};

/** Options within a facet are OR-ed; facets are AND-ed. */
function matches(p: Product, f: Filters) {
  const any = (facet: Facet, test: (v: string) => boolean) => !f[facet].length || f[facet].some(test);
  return (
    any("type", (v) => p.category === v) &&
    any("collection", (v) => p.collections.includes(v)) &&
    any("size", (v) => p.sizes.includes(v)) &&
    any("color", (v) => p.colors.some((c) => c.name === v)) &&
    any("price", (v) => prices[v as PriceRange](p.price))
  );
}

export function ProductListing({
  products,
  facets,
  initialQuery = "",
}: {
  products: Product[];
  facets: ("type" | "collection")[];
  initialQuery?: string;
}) {
  const { t, locale } = useI18n();
  const { products: allProducts, categories, collections, bestSellers } = useCatalog();
  const sizeOptions = [...new Set(allProducts.flatMap((p) => p.sizes))];
  const colorOptions = [...new Map(allProducts.flatMap((p) => p.colors.map((c) => [c.name, c] as const))).values()];
  const [filters, setFilters] = useState(none);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("relevance");
  const [drawer, setDrawer] = useState(false);

  const toggle = (facet: Facet, value: string) =>
    setFilters((f) => ({
      ...f,
      [facet]: f[facet].includes(value) ? f[facet].filter((v) => v !== value) : [...f[facet], value],
    }));
  const activeCount = Object.values(filters).flat().length;
  const visible = sortProducts(
    searchProducts(products, query).filter((p) => matches(p, filters)),
    sort,
    (a, b) => a.name.localeCompare(b.name, locale),
    bestSellers,
  );
  const clear = () => setFilters(none);

  const chip =
    "relative flex h-[35px] w-fit cursor-pointer items-center gap-1.5 rounded-full border border-[#dbdbdb] bg-white px-5 text-sm leading-none tracking-[-0.02em] text-soft tab:h-[39px] tab:text-base";
  const count = activeCount > 0 && (
    <span className="absolute -top-1.5 right-0 grid size-4 place-items-center rounded-full bg-ink text-[10px] text-white">
      {activeCount}
    </span>
  );
  const chipButton = (onOpen?: () => void) =>
    onOpen || !activeCount ? (
      <button type="button" onClick={onOpen} disabled={!onOpen} className={cn(chip, !onOpen && "cursor-default")}>
        {t.listing.filter} <FilterIcon className="h-3.5 w-[15px]" />
        {count}
      </button>
    ) : (
      <button type="button" onClick={clear} className={chip}>
        {t.listing.clear} <CloseIcon className="size-3.5" />
        {count}
      </button>
    );

  const panel = (
    <div>
      {facets.includes("type") && (
        <Group title={t.listing.type} count={filters.type.length} fixed>
          <Check
            label={t.common.all}
            checked={!filters.type.length}
            onChange={() => setFilters((f) => ({ ...f, type: [] }))}
          />
          {categories.map((c) => (
            <Check
              key={c.slug}
              label={c.name}
              checked={filters.type.includes(c.slug)}
              onChange={() => toggle("type", c.slug)}
            />
          ))}
        </Group>
      )}
      {facets.includes("collection") && (
        <Group title={t.listing.collection} count={filters.collection.length} fixed>
          {collections.map(({ name, slug }) => (
            <Check
              key={slug}
              label={name}
              checked={filters.collection.includes(slug)}
              onChange={() => toggle("collection", slug)}
            />
          ))}
        </Group>
      )}
      <Group title={t.common.size} count={filters.size.length}>
        <div className="grid grid-cols-3 gap-[5px]">
          {sizeOptions.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filters.size.includes(s)}
              onClick={() => toggle("size", s)}
              className={cn(
                "h-8 cursor-pointer rounded-full border px-3 text-left font-gs text-sm leading-none",
                filters.size.includes(s) ? "border-ink bg-ink text-white" : "border-black/12",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </Group>
      <Group title={t.common.color} count={filters.color.length}>
        <div className="space-y-2">
          {colorOptions.map(({ name, label, hex }) => (
            <button
              key={name}
              type="button"
              aria-pressed={filters.color.includes(name)}
              onClick={() => toggle("color", name)}
              className="flex cursor-pointer items-center gap-2.5 font-gs text-sm leading-none"
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full border",
                  filters.color.includes(name) ? "border-ink" : "border-black/12",
                )}
              >
                <span className="size-[22px] rounded-full" style={{ background: hex }} />
              </span>
              {label}
            </button>
          ))}
        </div>
      </Group>
      <Group title={t.listing.price} count={filters.price.length}>
        {(Object.keys(prices) as PriceRange[]).map((p) => (
          <Check key={p} label={t.listing.prices[p]} checked={filters.price.includes(p)} onChange={() => toggle("price", p)} />
        ))}
      </Group>
    </div>
  );

  return (
    <div className="desk:grid desk:grid-cols-[240px_1fr] desk:gap-12">
      <aside className="hidden desk:block">
        <div className="sticky top-32 max-h-[calc(100svh-140px)] overflow-y-auto pt-[100px] pb-2 no-scrollbar">
          <div className="mb-6 pt-2">{chipButton()}</div>
          {panel}
        </div>
      </aside>

      <div>
        <div className="grid grid-cols-2 items-center gap-y-6 desk:grid-cols-[328px_1fr]">
          <div className="desk:hidden">{chipButton(() => setDrawer(true))}</div>
          <label className="order-3 col-span-2 flex h-11 items-center gap-2 rounded-full border border-[#dbdbdb] px-4 focus-within:border-ink tab:max-w-[328px] desk:order-none desk:col-span-1">
            <SearchIcon className="size-4 text-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              aria-label={t.listing.searchLabel}
              className="min-w-0 flex-1 bg-transparent text-base tracking-[-0.02em] outline-none placeholder:text-soft"
            />
          </label>
          <SortSelect value={sort} onChange={setSort} className="justify-self-end" />
        </div>
        <p className="sr-only" aria-live="polite">
          {fill(t.listing.count, { n: visible.length })}
        </p>
        {visible.length ? (
          <ul className="mt-8 grid gap-5 tab:grid-cols-2 tab:gap-4 desk:mt-[62px] desk:grid-cols-3 desk:gap-y-6">
            {visible.map((p, i) => (
              <li key={p.slug} className="animate-rise" style={{ animationDelay: `${(i % 9) * 0.05}s` }}>
                <ProductCard product={p} showNew sizes="(min-width: 1200px) 313px, (min-width: 810px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-28 text-center">
            <p className="text-[32px] leading-[1.3] tracking-[-0.03em]">{t.listing.empty}</p>
            <button
              type="button"
              onClick={() => {
                clear();
                setQuery("");
              }}
              className="mt-3 cursor-pointer text-soft underline underline-offset-4 hover:text-ink"
            >
              {t.listing.reset}
            </button>
          </div>
        )}
      </div>

      <Drawer open={drawer} onOpenChange={setDrawer} title={t.listing.filters} width={343} bare>
        <div className="px-6 pt-2 pb-10">
          <div className="mb-6">{chipButton()}</div>
          {panel}
        </div>
      </Drawer>
    </div>
  );
}

function Group({
  title,
  count,
  fixed,
  children,
}: {
  title: string;
  count: number;
  /** Always expanded, without a toggle. */
  fixed?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(Boolean(fixed));
  const heading = (
    <span className="text-base leading-[1.2] tracking-[-0.02em]">
      {title} <span className="font-gs font-medium tracking-normal">({count})</span>
    </span>
  );
  return (
    <section className="border-t border-black/8 py-4">
      {fixed ? (
        heading
      ) : (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full cursor-pointer items-center justify-between"
        >
          {heading}
          <ChevronIcon className={cn("size-3.5 transition-transform", open && "rotate-180")} />
        </button>
      )}
      {open && <div className="mt-4 space-y-3">{children}</div>}
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 font-gs text-sm leading-[1.1]">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cn(
          "grid size-5 place-items-center rounded border peer-focus-visible:ring-2 peer-focus-visible:ring-ink/40",
          checked ? "border-ink" : "border-black/12",
        )}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
            <path d="M2 6.5 L5 9 L10 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      {label}
    </label>
  );
}
