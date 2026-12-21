"use client";

import Image from "next/image";
import { useState } from "react";

import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { toggleWishlist, useWishlist } from "@/lib/store/state";
import { discount, isNew, type Product } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { HeartIcon } from "./icons";
import { StoreLink } from "./ui";

export function NewTag({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "flex h-[21px] items-center rounded-full bg-white px-3 text-xs leading-none tracking-[-0.02em]",
        className,
      )}
    >
      {t.common.new}
    </span>
  );
}

export function ProductCard({
  product,
  sizes = "(min-width: 1200px) 400px, (min-width: 810px) 50vw, 100vw",
  showDiscount,
  showNew,
  flat,
  eager,
}: {
  product: Product;
  sizes?: string;
  showDiscount?: boolean;
  showNew?: boolean;
  /** Borderless variant used inside the Seasonal Drop grid. */
  flat?: boolean;
  /** Load the photo ahead of time, e.g. for cards waiting off-screen in a carousel. */
  eager?: boolean;
}) {
  const { t, price } = useI18n();
  const { name } = product;
  const [colorIndex, setColorIndex] = useState(0);
  const wished = useWishlist().includes(product.slug);
  const [front, back] = product.colors[colorIndex]!.images;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col bg-white",
        !flat && "overflow-hidden rounded-xl shadow-[0_0_3.8px_1px_rgba(0,0,0,.04),0_0_0_1px_rgba(0,0,0,.04)] transition-shadow duration-300 hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,.18),0_0_0_1px_rgba(0,0,0,.04)]",
      )}
    >
      <div className={cn("relative overflow-hidden bg-[#f1f1f1]", flat ? "aspect-[195/208] tab:aspect-[374/398]" : "aspect-[401/393]")}>
        <Image
          key={front}
          src={front!}
          alt={name}
          fill
          loading={eager ? "eager" : undefined}
          sizes={sizes}
          className={cn(
            "animate-store-fade object-cover transition-[opacity,scale] duration-500 group-hover:scale-105",
            back && "group-hover:opacity-0",
          )}
        />
        {back && (
          <Image
            src={back}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-[opacity,scale] duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
        )}
      </div>
      <div className="pointer-events-none absolute top-[15px] left-[15px] flex gap-2">
        {showDiscount && product.compareAt && (
          <span className="flex h-[21px] items-center rounded-full bg-sale px-2 font-gs text-xs leading-none font-medium text-white">
            -{discount(product)}%
          </span>
        )}
        {showNew && isNew(product) && <NewTag />}
      </div>
      <button
        type="button"
        aria-label={fill(wished ? t.product.removeFromWishlist : t.product.addToWishlist, { name })}
        aria-pressed={wished}
        onClick={() => toggleWishlist(product.slug)}
        className="absolute top-3 right-3 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-white transition-transform hover:scale-105"
      >
        <HeartIcon className={cn("size-5", wished && "animate-pop text-sale [&_path]:fill-current")} />
      </button>
      <div className={cn("flex flex-1 flex-col p-4 font-gs", flat && "max-tab:pr-2.5 max-tab:pb-3")}>
        <h3 className={cn("text-lg leading-[1.2] font-medium", flat && "truncate max-tab:text-base")}>
          <StoreLink
            href={`/product/${product.slug}`}
            className="after:absolute after:inset-0"
          >
            {name}
          </StoreLink>
        </h3>
        <div className="mt-1.5 flex items-start justify-between gap-2">
          <p className={cn("text-lg leading-[1.1] font-medium", flat && "max-tab:text-[15px]")}>
            {price(product.price)}{" "}
            {product.compareAt && (
              <span className={cn("ml-1 tracking-[-0.02em] text-soft line-through", flat && "max-tab:hidden")}>
                {price(product.compareAt)}
              </span>
            )}
          </p>
          <div className="relative z-10 flex gap-1">
            {product.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                aria-label={`${t.common.color}: ${c.label}`}
                aria-pressed={i === colorIndex}
                onClick={() => setColorIndex(i)}
                className={cn(
                  "grid size-6 cursor-pointer place-items-center rounded-full border",
                  i === colorIndex ? "border-[#828282] bg-white" : "border-black/9",
                  flat && "max-tab:size-[22px]",
                )}
              >
                <span
                  className={cn("size-5 rounded-full", flat && "max-tab:size-[18px]")}
                  style={{ background: c.hex }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
