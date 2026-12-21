"use client";

import { Menu } from "@base-ui/react/menu";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";

import { localeNames, LOCALE_COOKIE, localePath, locales, stripLocale, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

import { storeSurface } from "./ui";
import { ChevronIcon, GlobeIcon } from "./icons";

export function LanguageSwitcher({ full, className }: { full?: boolean; className?: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();

  const change = (next: Locale) => {
    if (next === locale) return;
    // Remember the choice so it wins over the browser's preferred language.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    const path = localePath(next, stripLocale(pathname)) + window.location.search + window.location.hash;
    router.push(path as Route, { scroll: false });
  };

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={`${t.common.language}: ${localeNames[locale]}`}
        className={cn(
          "group flex cursor-pointer items-center gap-1.5 font-gs text-sm leading-none font-medium tracking-[-0.02em] uppercase",
          className,
        )}
      >
        <GlobeIcon className="size-5" />
        {full ? <span className="normal-case">{localeNames[locale]}</span> : locale}
        <ChevronIcon className="size-3 transition-transform group-data-popup-open:rotate-180" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={12} align="end" collisionPadding={12} className="z-50">
          <Menu.Popup
            className={`${storeSurface} min-w-40 origin-(--transform-origin) rounded-xl bg-white p-1.5 shadow-[0_28px_56px_-16px_rgba(8,10,16,.22),0_0_0_1px_rgba(0,0,0,.05)] outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0`}
          >
            <Menu.RadioGroup value={locale} onValueChange={(v: Locale) => change(v)}>
              {locales.map((l) => (
                <Menu.RadioItem
                  key={l}
                  value={l}
                  lang={l}
                  closeOnClick
                  className="flex cursor-pointer items-center justify-between gap-6 rounded-lg px-3 py-2.5 text-[15px] leading-none tracking-[-0.02em] outline-none data-highlighted:bg-mist"
                >
                  {localeNames[l]}
                  <Menu.RadioItemIndicator className="size-1.5 rounded-full bg-ink" />
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
