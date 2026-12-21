import type { Locale } from "@/i18n/config";
import { I18nProvider } from "@/i18n/provider";
import { getMessages } from "@/i18n/server";
import { getStore } from "@/lib/store/data";

import { AnnouncementBar } from "./announcement-bar";
import { CatalogProvider } from "./catalog-provider";
import { InstagramSection, NewsletterSection, StoreFooter } from "./footer";
import { StoreHeader } from "./header";
import { StoreOverlays } from "./overlays";
import { PromoPopup } from "./promo-popup";
import { storeSurface } from "./ui";

export async function StoreShell({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const t = getMessages(locale);
  const store = await getStore(locale);
  const { products, categories, collections } = store;
  const bestSellers = store.inCollection("best-sellers").map((p) => p.slug);
  return (
    <I18nProvider locale={locale} messages={{ ...t, products: {}, colors: {} }}>
      <CatalogProvider catalog={{ products, categories, collections, bestSellers }}>
        <div lang={locale} className={`${storeSurface} min-h-svh overflow-x-clip bg-white`}>
          <StoreOverlays>
            <AnnouncementBar items={t.announcement} />
            <StoreHeader />
            <main>{children}</main>
            <InstagramSection t={t} />
            <NewsletterSection t={t} />
            <StoreFooter t={t} store={store} />
            <PromoPopup />
          </StoreOverlays>
        </div>
      </CatalogProvider>
    </I18nProvider>
  );
}
