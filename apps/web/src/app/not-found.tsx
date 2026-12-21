import { NotFoundView } from "@/components/store/not-found-view";
import { StoreShell } from "@/components/store/store-shell";
import { defaultLocale } from "@/i18n/config";

/** Fallback for URLs outside the storefront's language routes. */
export default function NotFound() {
  return (
    <StoreShell locale={defaultLocale}>
      <NotFoundView />
    </StoreShell>
  );
}
