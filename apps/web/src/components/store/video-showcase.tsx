"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

import { useCatalog } from "./catalog-provider";
import { ArrowIcon } from "./icons";
import { CoverImage, StoreLink } from "./ui";

const tabs = [
  { video: "zcfTuURQ6fj16eWY3wR4d8JrpMQ", slugs: ["zipper-jacket", "lightweight-jacket"] },
  { video: "qeYPOEiKOY9BacFDINoIhTVinQ", slugs: ["utility-cargo-pants", "high-waist-wide-leg-jeans"] },
  { video: "dvzUSnmkpCymqAVT1bLYMM1s", slugs: ["kids-graphic-t-shirt", "oversized-graphic-tee"] },
  { video: "xb9uVItBSbOJfoQKQmRfDyRoaEo", slugs: ["everyday-hoodie", "classic-hoodie"] },
];

/** Tabs that advance on their own while a clip plays behind them. */
export function VideoShowcase() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const { t, price } = useI18n();
  const { pick } = useCatalog();
  const tab = tabs[active]!;

  // Clips only load and play (and tabs only advance) while on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="section-y">
      <div className="relative h-[400px] overflow-hidden bg-ink tab:h-[70svh] desk:h-[90svh]">
        {/* Still frame underneath, so the section is never empty while the clip loads. */}
        <CoverImage
          key={`poster-${tab.video}`}
          eager
          src={`/store/posters/${tab.video}.webp`}
          className="animate-store-fade"
        />
        {visible && (
          <video
            key={tab.video}
            src={`/store/videos/${tab.video}.mp4`}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            className="animate-store-fade absolute inset-0 size-full object-cover"
          />
        )}
        <div className="absolute inset-x-0 top-[34px] flex justify-center gap-[15px] font-gs text-2xl leading-[.9] font-semibold tracking-[-0.03em] tab:top-16 tab:gap-7 tab:text-[44px] desk:text-[56px]">
          {t.home.videoTabs.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="relative cursor-pointer text-white/70"
            >
              {label}
              {i === active && visible && (
                <span
                  aria-hidden
                  className="animate-fill absolute inset-y-0 left-0 overflow-hidden text-left whitespace-nowrap text-white"
                  style={{ "--fill-duration": "10.3s" } as CSSProperties}
                  onAnimationEnd={() => setActive((a) => (a + 1) % tabs.length)}
                >
                  {label}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="absolute inset-x-6 bottom-6 flex justify-end tab:inset-x-[30px] tab:bottom-[30px] tab:justify-between desk:inset-x-10 desk:bottom-10">
          {pick(tab.slugs).map((p, i) => (
            <StoreLink
              key={p.slug}
              href={`/product/${p.slug}`}
              className={cn(
                "animate-rise group w-[135px] overflow-hidden rounded bg-white font-gs tab:w-[233px] tab:rounded-lg",
                i === 0 && "max-tab:hidden",
              )}
            >
              <span className="relative block aspect-[233/222] overflow-hidden bg-mist">
                <Image
                  src={p.colors[0]!.images[0]!}
                  alt=""
                  fill
                  sizes="233px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="relative block p-2 tab:px-4 tab:py-3">
                <span className="block text-xs leading-[1.1] font-medium tab:text-base">{p.name}</span>
                <span className="mt-1 block text-[11px] leading-[1.1] font-medium tab:text-sm">
                  {price(p.price)}{" "}
                  {p.compareAt && <span className="text-soft line-through">{price(p.compareAt)}</span>}
                </span>
                <ArrowIcon className="absolute right-5 bottom-5 hidden size-3 tab:block" />
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
