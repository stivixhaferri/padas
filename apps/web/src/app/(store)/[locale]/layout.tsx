import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StoreShell } from "@/components/store/store-shell";
import { isLocale, locales } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

type Params = { params: Promise<{ locale: string }> };

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { t } = await getI18n(params);
  return { title: { absolute: t.meta.title, template: "%s — Padas" }, description: t.meta.description };
}

export default async function StoreLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <StoreShell locale={locale}>{children}</StoreShell>;
}
