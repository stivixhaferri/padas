"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useState } from "react";

import { useI18n } from "@/i18n/provider";
import { submitForm } from "@/lib/store/submit-form";

import { CloseIcon } from "./icons";
import { CoverImage, storeSurface } from "./ui";

const SEEN_KEY = "ecom-promo-seen";
const field =
  "h-11 w-full rounded-full border border-[#dbdbdb] px-3.5 text-sm tracking-[-0.02em] outline-none placeholder:text-soft focus:border-ink";

/** Opens once per browser session, 8 seconds after the first page view. */
export function PromoPopup() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const timer = setTimeout(() => {
      // Don't stack on top of an open drawer.
      if (document.querySelector('[role="dialog"]')) return;
      sessionStorage.setItem(SEEN_KEY, "1");
      setOpen(true);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={`${storeSurface} fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-40px)] w-[calc(100%-40px)] max-w-[720px] -translate-1/2 flex-col-reverse overflow-hidden rounded-lg bg-white transition-[opacity,scale] duration-500 ease-[cubic-bezier(.22,1,.36,1)] outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 tab:h-[416px] tab:flex-row tab:rounded-xl`}
        >
          <div className="relative min-h-0 flex-[0_1_223px] tab:flex-1">
            <CoverImage
              src="/store/images/oFPyUntJXJlP9WAtwWoebObkPAM.webp"
              position="50.5% 6.9%"
              sizes="360px"
            />
          </div>
          <form
            className="flex shrink-0 flex-col items-center px-[25px] pt-[52px] pb-10 tab:flex-1 tab:px-[30px] tab:pt-12"
            onSubmit={(e) => {
              e.preventDefault();
              submitForm("newsletter", new FormData(e.currentTarget), t.forms.notConnected);
              setOpen(false);
            }}
          >
            <Dialog.Title className="text-center font-gs text-[34px] leading-[1.1] font-medium tracking-[-0.04em]">
              {t.promo.title}
            </Dialog.Title>
            <Dialog.Description className="mt-3 w-[230px] text-center text-sm leading-[1.2] tracking-[-0.04em] text-soft">
              {t.promo.text}
            </Dialog.Description>
            <input
              name="name"
              required
              placeholder={t.promo.name}
              aria-label={t.promo.name}
              autoComplete="name"
              className={`${field} mt-7`}
            />
            <input
              name="email"
              type="email"
              required
              placeholder={t.common.emailAddress}
              aria-label={t.common.emailAddress}
              autoComplete="email"
              className={`${field} mt-2.5`}
            />
            <button
              type="submit"
              className="mt-3 h-11 w-full cursor-pointer rounded-full bg-ink text-[15px] text-white hover:opacity-85"
            >
              {t.promo.submit}
            </button>
            <p className="mt-4 text-xs leading-[1.2] tracking-[-0.04em] text-soft">
              {t.promo.consent}
            </p>
          </form>
          <Dialog.Close
            aria-label={t.common.close}
            className="absolute top-4 right-3.5 grid size-8 cursor-pointer place-items-center rounded-full bg-black/8"
          >
            <CloseIcon className="size-3.5" />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
