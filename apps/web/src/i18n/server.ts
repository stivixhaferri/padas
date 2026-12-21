import type { Metadata } from "next";

import { defaultLocale, isLocale, localePath, locales, type Locale } from "./config";
import { de } from "./messages/de";
import { en, type Messages } from "./messages/en";
import { es } from "./messages/es";
import { fr } from "./messages/fr";

const messages: Record<Locale, Messages> = { en, es, fr, de };

/** Reads the `[locale]` segment. The layout has already rejected unknown values. */
export async function getI18n(params: Promise<{ locale: string }>) {
  const { locale: value } = await params;
  const locale = isLocale(value) ? value : defaultLocale;
  return { locale, t: messages[locale] };
}
export const getMessages = (locale: Locale) => messages[locale];

/** Page metadata with canonical and hreflang links; `path` is unprefixed. */
export function pageMetadata(locale: Locale, path: string, metadata: Metadata): Metadata {
  return {
    ...metadata,
    alternates: {
      canonical: localePath(locale, path),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])),
        "x-default": path,
      },
    },
  };
}
