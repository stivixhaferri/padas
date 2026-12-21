import { notFound } from "next/navigation";

/** Sends unknown storefront URLs to the localized 404 page. */
export default function UnknownPage() {
  notFound();
}
