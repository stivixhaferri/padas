import type { Locale } from "./config";

/** Replaces `{name}` placeholders. */
export const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => String(vars[key] ?? match));

/** Prices stay in US dollars; only the notation follows the language. */
export const formatPrice = (amount: number, locale: Locale) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol" }).format(
    amount,
  );

/** `date` is a calendar date such as "2026-06-25". */
export const formatDate = (date: string, locale: Locale, dateStyle: "medium" | "long" = "medium") =>
  new Intl.DateTimeFormat(locale, { dateStyle, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
