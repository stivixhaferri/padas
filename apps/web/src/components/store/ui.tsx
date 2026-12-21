import Image from "next/image";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { StoreLink } from "./store-link";

export { StoreLink };

/** Font, colour and light-only scheme shared by the page and its portals. */
export const storeSurface = "font-gv text-ink antialiased [color-scheme:light] [font-variation-settings:'wght'_450]";

const pill =
  "inline-flex h-[39px] items-center justify-center rounded-full px-[18px] [font-variation-settings:normal] font-[family-name:Inter_Variable,sans-serif] text-base leading-[1.2] shadow-[0_1px_2px_rgba(0,0,0,.05)] transition-[opacity,scale] duration-300 hover:scale-[1.04] hover:opacity-90 active:scale-95";
const tones = {
  dark: "bg-ink text-white",
  light: "bg-white text-ink",
  outline: "border border-ink bg-white text-ink",
};

export function PillLink({
  tone = "dark",
  className,
  ...props
}: ComponentProps<typeof StoreLink> & { tone?: keyof typeof tones }) {
  return <StoreLink className={cn(pill, tones[tone], className)} {...props} />;
}

export function CoverImage({
  src,
  position,
  alt = "",
  sizes = "100vw",
  className,
  priority,
  eager,
}: {
  src: string;
  position?: string;
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  /** Skip lazy loading, e.g. inside moving strips where images would pop in late. */
  eager?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      loading={eager ? "eager" : undefined}
      className={cn("object-cover", className)}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

/** Text that fades in letter by letter; screen readers get the plain string. */
export function Letters({ text, step = 0.025, delay = 0 }: { text: string; step?: number; delay?: number }) {
  let i = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, w) => (
          <span key={w}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((ch, c) => (
                <span
                  key={c}
                  className="animate-letter inline-block"
                  style={{ animationDelay: `${delay + i++ * step}s` }}
                >
                  {ch}
                </span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

/** Words slide up from behind a mask once the surrounding <Reveal> is shown. */
export function RiseWords({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, i) => (
          <span key={i}>
            <span className="rise-mask">
              <span className="rise-word" style={{ transitionDelay: `${i * 0.07}s` }}>
                {word}
              </span>
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

/** Seamless horizontal ticker. Items are rendered twice and shifted by half. */
export function Marquee({
  children,
  duration,
  gap,
  className,
}: {
  children: ReactNode;
  duration: number;
  gap: number;
  className?: string;
}) {
  const half = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" style={{ gap, paddingRight: gap }} inert={hidden}>
      {children}
    </div>
  );
  return (
    <div className={cn("overflow-hidden", className)}>
      <div
        className="animate-marquee flex w-max"
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}

export function SectionTitle({
  title,
  text,
  center,
  className,
}: {
  title: string;
  text?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(center && "text-center", className)}>
      <h2 className="t-h2">
        <RiseWords text={title} />
      </h2>
      {text && (
        <p
          className={cn(
            "t-lead mt-3 max-w-[340px] text-soft tab:max-w-[489px]",
            center && "mx-auto",
          )}
        >
          {text}
        </p>
      )}
    </div>
  );
}
