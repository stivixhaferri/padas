"use client";

import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";

import { localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";

/** next/link that takes an unprefixed path and adds the current language. */
export function StoreLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { locale } = useI18n();
  return <Link href={localePath(locale, href) as Route} {...props} />;
}
