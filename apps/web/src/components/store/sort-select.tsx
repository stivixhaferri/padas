"use client";

import { useI18n } from "@/i18n/provider";
import { isNew, type Product } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { ChevronIcon } from "./icons";

type Compare = (a: Product, b: Product) => number;
const place = (list: Product[], p: Product) => (list.includes(p) ? list.indexOf(p) : list.length);
const sorts = {
  relevance: () => 0,
  az: (a, b, byName) => byName(a, b),
  za: (a, b, byName) => byName(b, a),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  newest: (a, b) => Number(isNew(b)) - Number(isNew(a)),
  best: (a, b, _, best) => place(best, a) - place(best, b),
} satisfies Record<string, (a: Product, b: Product, byName: Compare, bestSellers: Product[]) => number>;
export type SortKey = keyof typeof sorts;

/** `byName` compares the names in the current language. */
export const sortProducts = (list: Product[], key: SortKey, byName: Compare, bestSellers: Product[]) =>
  [...list].sort((a, b) => sorts[key](a, b, byName, bestSellers));

export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: SortKey;
  onChange: (key: SortKey) => void;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "relative flex h-[35px] w-fit items-center gap-1.5 rounded-full border border-[#dbdbdb] bg-white px-4 text-sm leading-none tracking-[-0.02em] text-soft focus-within:border-ink tab:h-[39px] tab:text-base",
        className,
      )}
    >
      <span aria-hidden>{t.listing.sorts[value]}</span>
      <ChevronIcon className="size-3.5 text-ink" />
      <select
        aria-label={t.listing.sort}
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {Object.entries(t.listing.sorts).map(([k, label]) => (
          <option key={k} value={k} className="text-ink">
            {label}
          </option>
        ))}
      </select>
    </span>
  );
}
