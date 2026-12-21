"use client";

import { useI18n } from "@/i18n/provider";

import { usePlainHeader } from "./overlays";
import { PlainHeading } from "./sections";
import { CoverImage, Marquee, PillLink } from "./ui";

const strip = [
  "pfF9CYdiKYICQV8V7GAWCyUdA",
  "nKv8iipr7NtCDPtJI4RQj7h1UU",
  "Qi48myRGuvu4Nfx3srVaudfGZw",
  "7fNtDdVrr7dtNaAS1K5UNsuapI",
  "6tBIU3RjXuhWzXQzKDaPHRebXms",
  "cNiYqYEriYZ7IzilSPtqbi8RKI",
];

export function NotFoundView() {
  const { t } = useI18n();
  usePlainHeader();
  return (
    <>
      <section className="wrap pt-[130px] desk:pt-[170px]">
        <PlainHeading title={t.notFound.title} text={t.notFound.text}>
          <PillLink href="/" className="mt-7">
            {t.notFound.cta}
          </PillLink>
        </PlainHeading>
      </section>
      <Marquee duration={40} gap={0} className="mt-14 mb-[68px] bg-mist tab:mb-[84px]">
        {strip.map((id) => (
          <span key={id} className="relative block h-[260px] w-[227px] tab:h-[323px] tab:w-[282px]">
            <CoverImage eager src={`/store/images/${id}.webp`} sizes="282px" />
          </span>
        ))}
      </Marquee>
    </>
  );
}
