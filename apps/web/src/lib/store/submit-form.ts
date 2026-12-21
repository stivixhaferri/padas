"use client";

import { toast } from "sonner";

/**
 * Single hook-up point for every storefront form (newsletter, popup, contact).
 * No backend is connected yet, so nothing is sent and the visitor is told so.
 * `message` is that notice in the current language.
 * Replace the body with a tRPC mutation or an email-provider call when ready.
 */
export function submitForm(form: "newsletter" | "contact", data: FormData, message: string) {
  if (process.env.NODE_ENV === "development") {
    console.info(`[store] ${form} form submitted`, Object.fromEntries(data));
  }
  toast.info(message);
}
