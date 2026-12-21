import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JournalSection, PageHero } from "@/components/store/sections";
import { fill } from "@/i18n/format";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = async () => (await getStore("en")).articles.map(({ slug }) => ({ slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  const { locale, t } = await getI18n(params);
  const all = (await getStore(locale)).articles;
  const article = all.find((a) => a.slug === slug) ?? notFound();
  return { article, others: all.filter((a) => a !== article), locale, t };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article: a, locale } = await find(props);
  return pageMetadata(locale, `/journal/${a.slug}`, {
    title: a.title,
    description: a.excerpt,
    openGraph: { type: "article", images: [a.image] },
  });
}

export default async function ArticlePage(props: Props) {
  const { article, others, t } = await find(props);
  return (
    <>
      <PageHero
        image={article.image}
        position={article.position}
        eyebrow={article.topic.name}
        title={article.title}
        text={article.excerpt}
      />
      <article className="mx-auto max-w-[840px] px-5 pt-14 desk:pt-[100px]">
        <p className="mb-6 text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">{fill(t.journal.date, { date: article.date })}</p>
        <div className="prose-store prose-article" dangerouslySetInnerHTML={{ __html: article.body }} />
      </article>
      <JournalSection
        t={t}
        title={t.journal.relatedTitle}
        text={t.journal.relatedText}
        articles={others.slice(0, 3)}
      />
    </>
  );
}
