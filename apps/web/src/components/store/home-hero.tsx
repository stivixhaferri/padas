"use client";

import Image from "next/image";
import { useState } from "react";

import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

import { ArrowIcon } from "./icons";
import { CoverImage, Letters, PillLink, StoreLink } from "./ui";

const slides = [
  {
    image: "RdZtXOQVg6jVWKomi937lN2LFc",
    position: "50% 50%",
    card: { href: "/shop/category/t-shirt", image: "upIFky4DATIajqQ0EjWgzyb1Bo" },
  },
  {
    image: "NmyRMrP7J9zTBW31kc4ezVJKmo",
    position: "35.1% 9.1%",
    card: { href: "/shop/category/jacket", image: "KHUyQjOSP0zzc2gtUpVsAfutmfo" },
  },
  {
    image: "Iuek68XvjWSJkNCvJ0polkyDVD0",
    position: "54.7% 15.3%",
    card: { href: "/shop/category/pants", image: "ItLjkRxn5xVrrfjFE1r2SnKk8A" },
  },
];

export function HomeHero() {
  const [active, setActive] = useState(0);
  const { t } = useI18n();
  const slide = slides[active]!;
  const copy = t.home.slides[active]!;
  const next = () => setActive((a) => (a + 1) % slides.length);

  return (
    <section className="relative h-[65svh] min-h-[480px] overflow-hidden bg-ink text-white tab:h-[70svh] desk:h-[90svh]">
      {slides.map((s, i) => (
        <div
          key={s.image}
          className={cn(
            "absolute inset-0 brightness-[.88] transition-opacity duration-1000",
            i === active ? "opacity-100" : "opacity-0",
          )}
        >
          <CoverImage
            src={`/store/images/${s.image}.webp`}
            position={s.position}
            priority={i === 0}
            eager={i > 0}
            className={i === active ? "animate-kenburns" : undefined}
          />
        </div>
      ))}

      <div className="wrap absolute inset-x-0 bottom-[52px] desk:bottom-[68px]">
        <h1 key={`t${active}`} className="t-display">
          <Letters text={copy.title} />
        </h1>
        <p
          key={`p${active}`}
          className="mt-2 font-gs text-base leading-[1.2] tracking-[-0.03em] tab:text-xl desk:text-2xl"
        >
          <Letters text={copy.text} step={0.012} delay={0.3} />
        </p>
        <PillLink tone="light" href="/shop/collection/all" className="mt-5 desk:mt-7">
          {t.common.shopNow}
        </PillLink>
      </div>

      <StoreLink
        key={slide.card.href}
        href={slide.card.href}
        className="animate-rise group absolute right-[30px] bottom-[30px] hidden w-[276px] items-center gap-3 rounded-lg bg-white p-2.5 text-ink tab:flex"
      >
        <span className="relative size-20 overflow-hidden rounded-[5px] bg-mist">
          <Image src={`/store/images/${slide.card.image}.webp`} alt="" fill sizes="80px" className="object-cover" />
        </span>
        <span>
          <span className="block text-base leading-none tracking-[-0.03em]">{copy.card}</span>
          <span className="mt-[18px] flex items-center gap-2.5 font-gs text-[14.7px] leading-none font-medium tracking-[-0.03em] text-[#6f6f6f]">
            {t.home.shopNowCard}
            <ArrowIcon className="size-2.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </span>
      </StoreLink>

      <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2.5 desk:bottom-10">
        {slides.map((s, i) => (
          <button
            key={s.image}
            type="button"
            aria-label={fill(t.home.showSlide, { n: i + 1 })}
            aria-current={i === active}
            onClick={() => setActive(i)}
            className="group cursor-pointer py-2"
          >
            <span className="block h-[3px] w-[34px] overflow-hidden rounded-full bg-white/45 desk:h-1 desk:w-11">
              {i === active && (
                <span className="animate-fill block h-full rounded-full bg-white" onAnimationEnd={next} />
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
