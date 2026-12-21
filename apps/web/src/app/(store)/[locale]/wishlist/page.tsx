import type { Metadata } from "next";

import { PageHero } from "@/components/store/sections";
import { WishlistView } from "@/components/store/wishlist-view";
import { getI18n } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getI18n(params);
  return { title: t.nav.wishlist, robots: { index: false } };
}

export default async function WishlistPage({ params }: Props) {
  const { t } = await getI18n(params);
  return (
    <>
      <PageHero
        image="/store/images/ZKB4fWu4waKQDEeUJuY7xYwOsY0.webp"
        title={t.wishlist.title}
        text={t.wishlist.text}
      />
      <WishlistView />
    </>
  );
}
