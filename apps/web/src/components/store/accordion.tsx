"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import { ChevronIcon } from "./icons";

/** Single-open accordion used for product details and the FAQ. */
export function Accordion({
  items,
  defaultOpen = -1,
  faq,
  className,
}: {
  items: { title: string; text: string }[];
  defaultOpen?: number;
  /** FAQ spacing and text sizes. */
  faq?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={className}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.title} className="border-b-2 border-[#e3e3e3]">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-4 text-left leading-[1.2] tracking-[-0.02em]",
                  faq ? "py-[18px] text-xl tracking-normal" : "py-[21px] text-base tab:text-xl",
                )}
              >
                {item.title}
                <ChevronIcon className={cn("size-[18px] shrink-0 transition-transform", isOpen && "rotate-180")} />
              </button>
            </h3>
            <div
              id={`${id}-${i}`}
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity,margin] duration-300",
                isOpen ? "-mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p className={cn("pb-5", faq ? "text-[15px] leading-[1.2]" : "t-body text-soft")}>
                  {item.text}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
