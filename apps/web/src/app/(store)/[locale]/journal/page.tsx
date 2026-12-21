import type { Metadata } from "next";

import { JournalList } from "@/components/store/journal-list";
import { Reveal } from "@/components/store/reveal";
import { PageHero } from "@/components/store/sections";
import { SectionTitle } from "@/components/store/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/journal", { title: t.journal.title, description: t.journal.text });
}

export default async function JournalPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const { articles, topics } = await getStore(locale);
  return (
    <>
      <PageHero
        image="/store/images/ZKB4fWu4waKQDEeUJuY7xYwOsY0.webp"
        title={t.journal.title}
        text={t.journal.text}
      />
      <section className="wrap pt-14 pb-[68px] desk:pt-[120px] desk:pb-[84px]">
        <Reveal>
          <SectionTitle title={t.home.journalTitle} />
        </Reveal>
        <JournalList articles={articles.map(({ body: _, ...a }) => a)} topics={topics} />
      </section>
    </>
  );
}
