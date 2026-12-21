import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PlainHeading } from "@/components/store/sections";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getStore } from "@/lib/store/data";

type Props = { params: Promise<{ locale: string; policy: string }> };

export const generateStaticParams = async () => (await getStore("en")).pages.map(({ slug }) => ({ policy: slug }));

const find = async ({ params }: Props) => {
  const { policy } = await params;
  const { locale } = await getI18n(params);
  return { ...((await getStore(locale)).pages.find((p) => p.slug === policy) ?? notFound()), locale };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return pageMetadata(p.locale, `/${p.slug}`, { title: p.title, description: p.excerpt });
}

export default async function PolicyPage(props: Props) {
  const policy = await find(props);
  return (
    <article className="mx-auto max-w-[840px] px-5 pt-[130px] pb-[68px] desk:pt-[170px] desk:pb-[84px]">
      <PlainHeading title={policy.title} text={policy.excerpt || undefined} />
      <div className="prose-store prose-policy mt-12 desk:mt-[72px]" dangerouslySetInnerHTML={{ __html: policy.body }} />
    </article>
  );
}
