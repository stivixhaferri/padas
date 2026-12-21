"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";

import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

import { CloseIcon } from "./icons";
import { storeSurface } from "./ui";

export function Drawer({
  open,
  onOpenChange,
  title,
  children,
  width = 400,
  bare,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  children: ReactNode;
  width?: number;
  /** Large heading without the divider bar (filters panel). */
  bare?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            storeSurface,
            "fixed inset-y-0 right-0 z-50 flex max-w-full flex-col bg-white outline-none transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] data-ending-style:translate-x-full data-starting-style:translate-x-full",
          )}
          style={{ width }}
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-between",
              bare ? "px-6 pt-6 pb-4" : "h-16 border-b border-black/8 px-4",
            )}
          >
            <Dialog.Title
              className={cn(
                bare ? "text-2xl tracking-[-0.02em]" : "text-base leading-[1.2] tracking-[-0.02em]",
              )}
            >
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={t.common.close}
              className={cn(
                "grid cursor-pointer place-items-center rounded-full transition-transform duration-300 hover:rotate-90",
                bare ? "size-9 bg-black/8" : "size-8",
              )}
            >
              <CloseIcon className="size-[18px]" />
            </Dialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            {children}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
