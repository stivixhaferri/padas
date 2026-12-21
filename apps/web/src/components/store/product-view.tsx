"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { cart, toggleWishlist, useWishlist } from "@/lib/store/state";
import { isNew, type Product } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { Accordion } from "./accordion";
import { ChevronIcon, HeartIcon, RulerIcon } from "./icons";
import { useOpenPanel } from "./overlays";
import { NewTag } from "./product-card";
import { QuantityStepper } from "./quantity-stepper";
import { SizeGuide } from "./size-guide";
import { Letters } from "./ui";

export function ProductView({ product }: { product: Product }) {
  const { t, price } = useI18n();
  const { name, description } = product;
  const images = product.colors.flatMap((c) => c.images);
  const [index, setIndex] = useState(0);
  const [color, setColor] = useState(product.colors[0]!.name);
  const [size, setSize] = useState(product.sizes[0]!);
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const openPanel = useOpenPanel();
  const wished = useWishlist().includes(product.slug);

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  const addToCart = () => {
    cart.add({ slug: product.slug, color, size, qty }, product.stock);
    openPanel("cart");
  };

  return (
    <div className="grid gap-6 desk:grid-cols-[minmax(0,728fr)_minmax(0,484fr)] desk:gap-12">
      <div className="desk:sticky desk:top-32 desk:h-fit">
        <div className="flex gap-3">
          <div className="hidden w-[72px] shrink-0 flex-col gap-2 tab:flex">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={fill(t.product.showImage, { n: i + 1 })}
                aria-current={i === index}
                onClick={() => show(i)}
                className={cn(
                  "relative size-[72px] cursor-pointer overflow-hidden rounded-lg border bg-[#f1f1f1]",
                  i === index ? "border-ink" : "border-transparent",
                )}
              >
                <Image src={src} alt="" fill sizes="72px" className="object-contain" />
              </button>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-lg bg-[#f1f1f1]">
            <div
              ref={track}
              onScroll={(e) => {
                const el = e.currentTarget;
                setIndex(Math.round(el.scrollLeft / el.clientWidth));
              }}
              className="no-scrollbar flex aspect-[350/360] snap-x snap-mandatory overflow-x-auto tab:aspect-[644/650]"
            >
              {images.map((src, i) => (
                <div key={src} className="relative size-full shrink-0 snap-center">
                  <Image
                    src={src}
                    alt={`${name} ${i + 1}`}
                    fill
                    preload={i === 0}
                    sizes="(min-width: 1200px) 644px, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            {isNew(product) && <NewTag className="absolute top-5 right-4" />}
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir < 0 ? t.product.prevImage : t.product.nextImage}
                onClick={() => show((index + dir + images.length) % images.length)}
                className={cn(
                  "absolute top-1/2 hidden size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/70 backdrop-blur-lg hover:bg-white tab:grid",
                  dir < 0 ? "left-5" : "right-5",
                )}
              >
                <ChevronIcon className={cn("size-[18px]", dir < 0 ? "rotate-90" : "-rotate-90")} />
              </button>
            ))}
            <div className="absolute bottom-3.5 left-1/2 flex h-5 -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-2.5 tab:hidden">
              {images.map((src, i) => (
                <span
                  key={src}
                  className={cn("h-1 rounded-full transition-all", i === index ? "w-5 bg-ink" : "w-1 bg-black/25")}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2 desk:mt-0">
        <h1 className="text-[28px] leading-[1.1] tracking-[-0.03em] tab:text-[32px]">
          <Letters text={name} step={0.02} />
        </h1>
        <p className="mt-4 font-gs text-[22px] leading-none font-medium tab:text-2xl">
          {price(product.price)}{" "}
          {product.compareAt && (
            <span className="ml-1 text-soft line-through">{price(product.compareAt)}</span>
          )}
        </p>
        <p className="t-body mt-3 text-soft">{description}</p>

        <fieldset className="mt-10">
          <legend className="text-sm leading-none tab:text-[15px]">{t.product.selectColor}</legend>
          <div className="mt-3 flex gap-1">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                aria-label={`${t.common.color}: ${c.label}`}
                title={c.label}
                aria-pressed={c.name === color}
                onClick={() => {
                  setColor(c.name);
                  show(images.indexOf(c.images[0]!));
                }}
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-full border",
                  c.name === color ? "border-[#828282]" : "border-transparent",
                )}
              >
                <span className="size-[30px] rounded-full" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm leading-none tab:text-[15px]">{t.product.selectSize}</legend>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === size}
                onClick={() => setSize(s)}
                className={cn(
                  "h-[43px] w-[76px] cursor-pointer rounded-full border font-gs text-[15px] font-medium transition-colors max-tab:w-[66px]",
                  s === size ? "border-ink" : "border-[#e3e3e3] hover:border-ink/50",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>

        <p className="t-body mt-6 mb-2.5 text-soft">{t.common.quantity}</p>
        <QuantityStepper value={qty} max={product.stock} onChange={setQty} />

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={addToCart}
            className="h-11 min-w-[166px] cursor-pointer px-4 active:scale-95 rounded-full border border-ink text-sm tracking-[-0.02em] transition-[background-color,color,scale] duration-300 hover:bg-ink hover:text-white tab:h-12 tab:text-base"
          >
            {t.product.addToCart}
          </button>
          <button
            type="button"
            onClick={addToCart}
            className="h-11 min-w-[166px] cursor-pointer px-4 active:scale-95 rounded-full bg-ink text-sm tracking-[-0.02em] text-white transition-[opacity,scale] duration-300 hover:opacity-85 tab:h-12 tab:text-base"
          >
            {t.product.buyNow}
          </button>
        </div>

        <div className="t-body mt-9 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            aria-pressed={wished}
            onClick={() => toggleWishlist(product.slug)}
            className="flex cursor-pointer items-center gap-2"
          >
            <HeartIcon className={cn("size-5", wished && "animate-pop text-sale [&_path]:fill-current")} />
            {t.product.wishlist}
          </button>
          <button type="button" onClick={() => setGuide(true)} className="flex cursor-pointer items-center gap-2">
            <RulerIcon className="size-5" />
            {t.product.sizeGuide}
          </button>
          <span className="flex items-center gap-2 font-gs font-medium tracking-[-0.04em]">
            <span className="size-1 rounded-full bg-[#26d18a]" />
            {fill(t.product.inStock, { n: product.stock })}
          </span>
        </div>

        {product.details.length > 0 && (
          <dl className="mt-9 divide-y divide-black/8 border-y border-black/8">
            {product.details.map((d) => (
              <div key={d.label} className="t-body flex justify-between gap-6 py-3">
                <dt className="text-soft">{d.label}</dt>
                <dd className="text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <Accordion items={t.product.details} className="mt-[50px]" />
      </div>

      <SizeGuide open={guide} onOpenChange={setGuide} />
    </div>
  );
}
