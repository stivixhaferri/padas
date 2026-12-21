"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";

import { localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";

import { useCatalog } from "./catalog-provider";
import { Drawer } from "./drawer";
import { SearchIcon } from "./icons";
import { StoreLink } from "./ui";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function SearchDrawer({ open, onOpenChange }: Props) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const { categories } = useCatalog();
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={t.search.title}>
      <div className="px-5 pt-5">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            if (!q) return;
            onOpenChange(false);
            router.push(localePath(locale, `/search?q=${encodeURIComponent(q)}`) as Route);
          }}
          className="flex h-12 items-center gap-2.5 rounded-full border border-[#dbdbdb] px-4 focus-within:border-ink"
        >
          <SearchIcon className="size-5 text-soft" />
          <input
            name="q"
            type="search"
            placeholder={t.common.searchPlaceholder}
            aria-label={t.search.products}
            className="min-w-0 flex-1 bg-transparent tracking-[-0.02em] outline-none placeholder:text-soft"
          />
        </form>
        <p className="mt-10 text-sm">{t.search.popular}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.filter((c) => c.showInMenu).slice(0, 4).map((c) => (
            <StoreLink
              key={c.slug}
              href={`/shop/category/${c.slug}`}
              onClick={() => onOpenChange(false)}
              className="rounded-full bg-mist px-4 py-1.5 text-sm transition-colors hover:bg-ink hover:text-white"
            >
              {c.name}
            </StoreLink>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
