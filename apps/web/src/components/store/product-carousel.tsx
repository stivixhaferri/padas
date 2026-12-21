"use client";

import { useRef } from "react";

import { useI18n } from "@/i18n/provider";
import type { Product } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { ChevronIcon } from "./icons";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";
import { StoreLink } from "./ui";

export function ProductCarousel({
  products,
  perView,
  showNew,
  viewMore,
  className,
}: {
  products: Product[];
  /** Cards visible at the desktop breakpoint. */
  perView: 3 | 4;
  showNew?: boolean;
  viewMore?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const track = useRef<HTMLUListElement>(null);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first || !second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const max = el.scrollWidth - el.clientWidth;
    const atEnd = el.scrollLeft >= max - 4;
    const atStart = el.scrollLeft <= 4;
    const left =
      dir === 1 ? (atEnd ? 0 : el.scrollLeft + step) : atStart ? max : el.scrollLeft - step;
    el.scrollTo({ left, behavior: "smooth" });
  };

  const arrow =
    "grid size-[38px] cursor-pointer place-items-center rounded-full border border-black/8 bg-white transition-[border-color,scale] hover:border-ink active:scale-90 tab:size-[34px]";

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="order-2 mt-4 flex items-center justify-center gap-2 tab:order-none tab:mt-0 tab:mb-5 tab:justify-end">
        {viewMore && (
          <StoreLink
            href={viewMore}
            className="mr-0.5 hidden text-sm leading-[1.2] tracking-[-0.02em] text-soft hover:text-ink tab:block"
          >
            {t.common.viewMore}
          </StoreLink>
        )}
        <button type="button" aria-label={t.product.prev} onClick={() => move(-1)} className={arrow}>
          <ChevronIcon className="size-3.5 rotate-90" />
        </button>
        <button type="button" aria-label={t.product.next} onClick={() => move(1)} className={arrow}>
          <ChevronIcon className="size-3.5 -rotate-90" />
        </button>
      </div>
      <ul
        ref={track}
        className={cn(
          "no-scrollbar relative flex snap-x snap-mandatory scroll-px-1 overflow-x-auto p-1",
          perView === 3 ? "gap-4 desk:gap-6" : "gap-4",
        )}
      >
        {products.map((p, i) => (
          <li
            key={p.slug}
            className={cn(
              "w-full shrink-0 snap-start tab:w-[calc((100%-16px)/2)]",
              perView === 3 ? "desk:w-[calc((100%-48px)/3)]" : "desk:w-[calc((100%-48px)/4)]",
            )}
          >
            <Reveal className="h-full" delay={Math.min(i, perView - 1) * 0.09}>
              <ProductCard product={p} eager showDiscount showNew={showNew} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
