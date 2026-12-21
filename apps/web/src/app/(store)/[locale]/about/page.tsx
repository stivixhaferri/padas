import type { Metadata } from "next";

import { CountUp } from "@/components/store/count-up";
import { Reveal, ScrollWords } from "@/components/store/reveal";
import { PageHero } from "@/components/store/sections";
import { CoverImage } from "@/components/store/ui";
import { getI18n, pageMetadata } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/about", { title: t.about.title, description: t.about.text });
}

const numbers = ["15K+", "250+", "50+", "400K+"];

export default async function AboutPage({ params }: Props) {
  const { t } = await getI18n(params);
  return (
    <>
      <PageHero
        align="bottom"
        tall
        image="/store/images/A1ohgDDriWHpU5tsC0D3LNCYv4.webp"
        title={t.about.title}
        text={t.about.text}
      />
      <section className="wrap section-y">
        <ScrollWords
          text={t.about.statement}
          className="ml-auto text-[28px] leading-[1.15] tracking-[-0.03em] tab:text-[40px] desk:w-3/4 desk:text-5xl"
        />
      </section>
      <section className="wrap section-y grid gap-4 desk:grid-cols-[684fr_560fr]">
        <Reveal as="ul" variant="stagger" className="grid gap-4 tab:grid-cols-2">
          {t.about.stats.map(({ label, text }, i) => (
            <li key={label} className="flex min-h-[220px] flex-col rounded-xl bg-mist p-6 tab:min-h-[283px] tab:p-7">
              <p className="text-5xl leading-none tracking-[-0.03em] tab:mt-2 tab:text-[64px]">
                <CountUp value={numbers[i]!} />
              </p>
              <p className="mt-auto text-xl leading-[1.2] tracking-[-0.02em]">{label}</p>
              <p className="mt-2 text-sm leading-[1.2] tracking-[-0.02em] text-soft">{text}</p>
            </li>
          ))}
        </Reveal>
        <Reveal variant="clip" className="relative h-[420px] overflow-hidden rounded-xl tab:h-[583px]">
          <CoverImage
            src="/store/images/IeXHz2Smpvvv8yFZ1hEOUmD6TE.webp"
            position="48.4% 8.3%"
            sizes="(min-width: 1200px) 560px, 100vw"
          />
        </Reveal>
      </section>
    </>
  );
}
