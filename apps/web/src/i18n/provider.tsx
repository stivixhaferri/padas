"use client";

import { createContext, use, useEffect, type ReactNode } from "react";

import type { Locale } from "./config";
import { formatPrice } from "./format";
import type { Messages } from "./messages/en";

type I18n = { locale: Locale; t: Messages };
const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  // The root layout is shared with the app area, so <html lang> is set here.
  useEffect(() => {
    document.documentElement.lang = locale;
    return () => {
      document.documentElement.lang = "en";
    };
  }, [locale]);
  return <I18nContext value={{ locale, t: messages }}>{children}</I18nContext>;
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  const { locale, t } = value;
  return {
    locale,
    t,
    price: (amount: number) => formatPrice(amount, locale),
  };
}
