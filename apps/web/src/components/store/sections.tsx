import type { ReactNode } from "react";

import { fill } from "@/i18n/format";
import type { Messages } from "@/i18n/messages/en";
import type { Article } from "@/lib/store/types";
import { cn } from "@/lib/utils";

import { LeafIcon, ReturnsIcon, ShieldIcon, StarIcon, TruckIcon } from "./icons";
import { LazyVideo } from "./lazy-video";
import { Parallax, Reveal } from "./reveal";
import { CoverImage, Letters, Marquee, RiseWords, SectionTitle, StoreLink } from "./ui";

/** Full-bleed photo header shared by every page except home. */
export function PageHero({
  image,
  position,
  title,
  text,
  eyebrow,
  align = "center",
  tall,
}: {
  image: string;
  position?: string;
  title: string;
  text?: string;
  eyebrow?: string;
  align?: "center" | "bottom";
  tall?: boolean;
}) {
  const center = align === "center";
  return (
    <section
      className={cn(
        "relative flex h-[65svh] min-h-[440px] overflow-hidden bg-ink text-white",
        tall ? "desk:h-svh" : "desk:h-[80svh]",
        center ? "items-center justify-center text-center" : "items-end",
      )}
    >
      <Parallax className="brightness-[.85]">
        <CoverImage src={image} position={position} priority />
      </Parallax>
      <div className={cn("wrap relative", center ? "pt-4" : "pb-10 desk:pb-[90px]")}>
        {eyebrow && (
          <p className="mb-1.5 text-base leading-[1.2] tracking-[-0.02em] tab:text-xl">{eyebrow}</p>
        )}
        <h1 className={cn("t-display", center && "mx-auto max-w-[1100px]")}>
          <Letters text={title} />
        </h1>
        {text && (
          <p
            className={cn(
              "mt-5 text-base leading-[1.2] tracking-[-0.02em] tab:text-xl",
              center ? "mx-auto max-w-[300px] tab:max-w-[473px]" : "max-w-[560px] desk:text-2xl",
            )}
          >
            <Letters text={text} step={0.008} delay={0.3} />
          </p>
        )}
      </div>
    </section>
  );
}

/** Plain title block for pages without a photo header. */
export function PlainHeading({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="t-display">
        <Letters text={title} />
      </h1>
      {text && (
        <p className="mt-4 max-w-[330px] text-base leading-[1.2] tracking-[-0.02em] text-soft tab:mt-5 tab:max-w-[600px] tab:text-xl">
          {text}
        </p>
      )}
      {children}
    </div>
  );
}

const perkIcons = [TruckIcon, LeafIcon, ReturnsIcon, ShieldIcon];

export function Confidence({ t }: { t: Messages }) {
  return (
    <section className="wrap section-y">
      <Reveal className="rounded-xl bg-mist/88 p-[30px] tab:p-10">
        <h2 className="max-w-60 text-[30px] leading-[1.1] tracking-[-0.03em] tab:max-w-none tab:text-[40px]">
          <RiseWords text={t.perks.title} />
        </h2>
        <ul className="mt-10 grid tab:grid-cols-2 tab:gap-y-8 desk:grid-cols-4">
          {t.perks.items.map(({ title, text }, i) => {
            const Icon = perkIcons[i]!;
            return (
            <li
              key={title}
              className="border-black/12 py-6 first:pt-0 last:pb-0 not-last:border-b tab:border-b-0! tab:py-0 tab:pr-8 tab:even:border-l tab:even:pl-8 desk:not-first:border-l desk:not-first:pl-8 desk:last:pr-0"
            >
              <Icon className="-ml-0.5 size-9 tab:mb-0" />
              <h3 className="mt-3 font-gs text-lg leading-[1.2] font-medium tracking-[-0.03em]">{title}</h3>
              <p className="mt-3 text-sm leading-[1.1] tracking-[-0.03em] text-[#444]">{text}</p>
            </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

const testimonials: { name: string; video?: string; image?: string; position?: string }[] = [
  {
    name: "Ethan",
    video: "fIRtnbwFlD9Y6pZZ8MAUTABvY",
  },
  {
    name: "Noah",
    image: "yS3zAxCDS2t35sHImxYjH0I80k",
  },
  {
    name: "Olivia",
    video: "mGyMPeNKazzDaaM9N2V0nzb0gM",
  },
  {
    name: "Sophia",
    image: "oFPyUntJXJlP9WAtwWoebObkPAM",
  },
  {
    name: "Mason",
    video: "KzclN8qp4qDFuA0ccuMFd3pI5rE",
  },
  {
    name: "Liam",
    image: "8nTAzqEU3n809ltXhD7254Kw",
    position: "51.5% 14.1%",
  },
];

export function Testimonials({ t }: { t: Messages }) {
  return (
    <section className="section-y">
      <Reveal>
        <SectionTitle
          center
          title={t.testimonials.title}
          text={t.testimonials.text}
        />
      </Reveal>
      <Marquee duration={60} gap={12} className="edge-fade mt-14 tab:mt-[72px]">
        {testimonials.map((person, i) => (
          <figure
            key={person.name}
            className="relative h-[346px] w-[260px] overflow-hidden rounded-xl bg-mist text-white tab:h-[386px] tab:w-[300px]"
          >
            {person.video ? (
              <LazyVideo id={person.video} />
            ) : (
              <CoverImage eager src={`/store/images/${person.image}.webp`} position={person.position} sizes="300px" />
            )}
            <div className="absolute inset-x-0 bottom-0 flex h-[139px] flex-col justify-end bg-[linear-gradient(182deg,rgba(255,255,255,0)_11%,rgba(30,30,30,.5)_41.6%,#1f1f1f_100%)] p-5 font-gs font-medium tab:p-6">
              <blockquote className="text-base leading-[1.1] tracking-[-0.03em]">“{t.testimonials.quotes[i]}”</blockquote>
              <figcaption className="mt-3 flex justify-between text-xs leading-none tracking-[-0.03em] text-[#d3d3d3]">
                {fill(t.testimonials.by, { name: person.name })}
                <span role="img" aria-label={t.testimonials.stars} className="flex gap-0.5 text-white">
                  {Array.from({ length: 5 }, (_, star) => (
                    <StarIcon key={star} className="size-[13px]" />
                  ))}
                </span>
              </figcaption>
            </div>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}

function ArticleCard({ t, article, feature }: { t: Messages; article: Article; feature?: boolean }) {
  return (
    <StoreLink
      href={`/journal/${article.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-xl bg-mist/88 p-4 tab:flex-row tab:gap-5 tab:p-6",
        feature && "desk:flex-col desk:gap-0",
      )}
    >
      <div
        className={cn(
          "relative h-[258px] shrink-0 overflow-hidden rounded-[10px] tab:h-[202px] tab:w-[36%] tab:min-w-[246px]",
          feature ? "desk:h-80 desk:w-full" : "desk:w-[246px]",
        )}
      >
        <CoverImage
          src={article.image}
          position={article.position}
          sizes="(min-width: 1200px) 512px, (min-width: 810px) 320px, 100vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className={cn("flex flex-1 flex-col pt-[22px] tab:py-5", feature && "desk:pt-[22px] desk:pb-0")}>
        <h3 className="text-xl leading-[1.15] tracking-[-0.02em] tab:text-2xl">{article.title}</h3>
        <p className="mt-3 text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">
          {article.excerpt}
        </p>
        <p className="mt-6 flex justify-between text-sm leading-[1.2] tracking-[-0.02em] text-soft tab:mt-auto tab:text-lg">
          {article.date}
          <span className={cn("group-hover:text-ink tab:hidden", feature && "desk:inline")}>{t.common.readMore}</span>
        </p>
      </div>
    </StoreLink>
  );
}

export function JournalSection({
  t,
  title,
  text,
  articles,
}: {
  t: Messages;
  title: string;
  text: string;
  articles: Article[];
}) {
  const viewMore = (className: string) => (
    <StoreLink
      href="/journal"
      className={cn("text-sm leading-[1.2] tracking-[-0.02em] text-soft hover:text-ink tab:text-base", className)}
    >
      {t.common.viewMore}
    </StoreLink>
  );
  return (
    <section className="wrap section-y">
      <Reveal>
        <SectionTitle title={title} text={text} />
      </Reveal>
      <div className="mt-10 mb-2.5 hidden justify-end tab:flex">{viewMore("")}</div>
      <Reveal variant="stagger" className="mt-14 grid gap-[18px] tab:mt-0 desk:grid-cols-[560fr_684fr] desk:grid-rows-2 desk:gap-x-4">
        {articles.map((a, i) => (
          <div key={a.slug} className={cn(i === 0 && "desk:row-span-2")}>
            <ArticleCard t={t} article={a} feature={i === 0} />
          </div>
        ))}
      </Reveal>
      <div className="mt-5 text-right tab:hidden">{viewMore("")}</div>
    </section>
  );
}
