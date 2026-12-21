"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { stripLocale } from "@/i18n/config";
import { fill } from "@/i18n/format";
import type { Messages } from "@/i18n/messages/en";
import { useI18n } from "@/i18n/provider";
import { useCart, useWishlist } from "@/lib/store/state";
import type { Category, Collection } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { useCatalog } from "./catalog-provider";
import {
  CartIcon,
  ChevronIcon,
  CloseIcon,
  HeartIcon,
  SearchIcon,
  UserIcon,
} from "./icons";
import { LanguageSwitcher } from "./language-switcher";
import { PadasLogo } from "./logo";
import { useIsPlainHeader, useOpenPanel } from "./overlays";
import { StoreLink } from "./ui";

/** Routes that open with a full-bleed photo, where the header is white on top of it. */
const HERO_PATHS = /^\/($|shop\/|about$|journal|wishlist$|search$)/;

type NavItem = { label: string; href: string };

function getNav(t: Messages, catalog: { categories: Category[]; collections: Collection[] }) {
  const categories: NavItem[] = catalog.categories
    .filter((c) => c.showInMenu)
    .map((c) => ({ label: c.plural, href: `/shop/category/${c.slug}` }));
  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: t.nav.collections,
      items: catalog.collections
        .filter((c) => c.showInMenu)
        .map((c) => ({ label: c.name, href: `/shop/collection/${c.slug}` })),
    },
    {
      title: t.nav.categories,
      items: [{ label: t.nav.allProducts, href: "/shop/category/all" }, ...categories],
    },
  ];
  return {
    categories,
    groups,
    journal: { label: t.nav.journal, href: "/journal" },
    about: { label: t.nav.about, href: "/about" },
    contact: { label: t.nav.contact, href: "/contact" },
  };
}

function Badge({ count, light }: { count: number; light: boolean }) {
  return (
    <span
      key={count}
      className={cn(
        "animate-pop absolute -top-1 -right-2 grid h-3.5 min-w-3.5 place-items-center rounded-full px-0.5 font-gs text-[10px] leading-none",
        light ? "bg-white text-ink" : "bg-ink text-white",
      )}
    >
      {count}
    </span>
  );
}

function NavLink({
  label,
  href,
  className,
  onClick,
}: NavItem & { className?: string; onClick?: () => void }) {
  return (
    <StoreLink
      href={href}
      onClick={onClick}
      className={cn(
        "relative font-gs text-base leading-[1.2] font-medium tracking-[-0.03em] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100",
        className,
      )}
    >
      {label}
    </StoreLink>
  );
}

export function StoreHeader() {
  const { t } = useI18n();
  const catalog = useCatalog();
  const { categories, groups, journal, about, contact } = getNav(t, catalog);
  const menuCollections = catalog.collections.filter((c) => c.showInMenu && c.menuImage).slice(0, 4);
  const plain = useIsPlainHeader();
  const pathname = stripLocale(usePathname());
  const openPanel = useOpenPanel();
  const { count } = useCart();
  const wishlist = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [mobile, setMobile] = useState<"root" | "shop" | null>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const mobileOpen = mobile !== null;
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobile(null);
    };
    // Never leave the page locked after resizing to the desktop layout.
    const desktop = window.matchMedia("(min-width: 1200px)");
    const onDesktop = () => {
      if (desktop.matches) setMobile(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [mobileOpen]);

  const light = !plain && HERO_PATHS.test(pathname) && !scrolled && !mobileOpen;
  const closeAll = () => {
    setShopOpen(false);
    setMobile(null);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-8 z-40 border-b border-transparent transition-[background-color,color] duration-300",
        light ? "text-white" : "text-ink",
        (scrolled || mobileOpen) && "bg-white",
        scrolled && !mobileOpen && "border-black/8",
      )}
    >
      <div
        className={cn(
          "wrap relative flex items-center justify-between transition-[height] duration-300 desk:justify-start",
          scrolled ? "h-[66px] desk:h-[76px]" : "h-[88px] desk:h-[100px]",
        )}
      >
        <StoreLink
          href="/"
          aria-label={t.nav.home}
          onClick={closeAll}
          className="flex items-center"
        >
          <PadasLogo
            className={cn("w-auto transition-[height] duration-300", scrolled ? "h-[50px] desk:h-[58px]" : "h-[62px] desk:h-[74px]")}
          />
        </StoreLink>

        <nav aria-label={t.nav.main} className="ml-[110px] hidden items-center gap-10 desk:flex">
          <div
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShopOpen(false);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setShopOpen(false);
            }}
          >
            <button
              type="button"
              aria-expanded={shopOpen}
              onClick={() => setShopOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 py-3 uppercase font-gs text-base leading-[1.2] font-medium tracking-[-0.03em]"
            >
              <span className={cn("border-b", shopOpen ? "border-current" : "border-transparent")}>
                {t.nav.shop}
              </span>
              <ChevronIcon
                className={cn("size-3.5 transition-transform", shopOpen && "rotate-180")}
              />
            </button>
            <div
              inert={!shopOpen}
              className={cn(
                "absolute top-[calc(50%+20px)] left-1/2 w-[1040px] -translate-x-[432px] pt-5 text-ink transition-[opacity,translate] duration-200",
                shopOpen ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
              )}
            >
              <div className="flex justify-between rounded-xl bg-white p-9 shadow-[0_28px_56px_-16px_rgba(8,10,16,.22)]">
                <div>
                  <p className="font-gs text-sm leading-none font-medium tracking-[-0.03em] text-soft uppercase">
                    {t.nav.categories}
                  </p>
                  <ul className="mt-[18px] space-y-[17px]">
                    {[{ label: t.common.all, href: "/shop/category/all" }, ...categories].map((l) => (
                      <li key={l.label}>
                        <NavLink {...l} onClick={closeAll} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-gs text-sm leading-none font-medium tracking-[-0.03em] text-soft uppercase">
                    {t.nav.shopFromCollections}
                  </p>
                  <ul className="mt-[18px] flex gap-4">
                    {menuCollections.map((c) => (
                      <li key={c.slug}>
                        <StoreLink
                          href={`/shop/collection/${c.slug}`}
                          onClick={closeAll}
                          className="group block w-[156px] text-center text-[15px] leading-[1.1]"
                        >
                          <span className="relative mb-2.5 block h-[195px] overflow-hidden rounded-lg bg-mist">
                            <Image
                              src={c.menuImage!}
                              alt=""
                              fill
                              sizes="200px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </span>
                          {c.name}
                        </StoreLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          {[journal, about, contact].map((l) => (
            <NavLink key={l.href} {...l} className="uppercase" />
          ))}
        </nav>

        <div className="flex items-center gap-[18px] desk:ml-auto desk:gap-6">
          <LanguageSwitcher className="hidden tab:flex" />
          {!mobileOpen && (
            <>
              <button
                type="button"
                aria-label={t.common.search}
                className="cursor-pointer"
                onClick={() => openPanel("search")}
              >
                <SearchIcon className="size-[21px]" />
              </button>
              <StoreLink href="/login" aria-label={t.nav.account}>
                <UserIcon className="size-5" />
              </StoreLink>
              <StoreLink
                href="/wishlist"
                aria-label={fill(t.nav.wishlistCount, { n: wishlist.length })}
                className="relative hidden tab:block"
              >
                <HeartIcon className="size-[22px]" />
                <Badge count={wishlist.length} light={light} />
              </StoreLink>
              <button
                type="button"
                aria-label={fill(t.nav.cartCount, { n: count })}
                className="relative cursor-pointer"
                onClick={() => openPanel("cart")}
              >
                <CartIcon className="size-[23px]" />
                <Badge count={count} light={light} />
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobile(mobileOpen ? null : "root")}
            className="grid size-6 cursor-pointer place-items-center desk:hidden"
          >
            {mobileOpen ? (
              <CloseIcon className="size-6" />
            ) : (
              <span className="flex flex-col gap-[11px]">
                <span className="h-0.5 w-6 rounded-full bg-current" />
                <span className="h-0.5 w-6 rounded-full bg-current" />
              </span>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="wrap animate-store-fade h-[calc(100svh-98px)] overflow-y-auto overscroll-contain bg-white pt-2 pb-10 desk:hidden"
        >
          {mobile === "root" ? (
            <ul className="text-[28px] leading-[1.2] tracking-[-0.03em]">
              <li className="animate-rise">
                <button
                  type="button"
                  onClick={() => setMobile("shop")}
                  className="flex w-full cursor-pointer items-center justify-between border-b border-black/10 py-4"
                >
                  {t.nav.shop}
                  <ChevronIcon className="size-5 -rotate-90 text-soft" />
                </button>
              </li>
              {[journal, about, { label: t.nav.wishlist, href: "/wishlist" }, contact].map((l) => (
                <li key={l.href} className="animate-rise">
                  <StoreLink
                    href={l.href}
                    onClick={closeAll}
                    className="block border-b border-black/10 py-4"
                  >
                    {l.label}
                  </StoreLink>
                </li>
              ))}
              <li className="animate-rise py-6 tab:hidden">
                <LanguageSwitcher full className="text-lg" />
              </li>
            </ul>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setMobile("root")}
                className="flex cursor-pointer items-center gap-3 py-2 text-base tracking-[-0.02em] text-soft"
              >
                <ChevronIcon className="size-[18px] rotate-90 text-ink" /> {t.common.back}
              </button>
              {groups.map((group) => (
                <div key={group.title} className="mt-6 mb-10">
                  <p className="border-b border-black/10 pb-4 font-gs text-2xl leading-none font-medium">
                    {group.title}
                  </p>
                  <ul>
                    {group.items.map((l) => (
                      <li key={l.label}>
                        <StoreLink
                          href={l.href}
                          onClick={closeAll}
                          className="flex h-[52px] items-center justify-between border-b border-black/10 text-xl leading-none tracking-[-0.02em]"
                        >
                          {l.label}
                          <ChevronIcon className="size-4 -rotate-90 text-soft" />
                        </StoreLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}
        </nav>
      )}
    </header>
  );
}
