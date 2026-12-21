"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/provider";
import type { Article, Topic } from "@/lib/store/types";

import { Tabs } from "./tabs";
import { CoverImage, StoreLink } from "./ui";

/** `articles` should omit bodies: this is a client component. */
export function JournalList({ articles, topics }: { articles: Omit<Article, "body">[]; topics: Topic[] }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("all");
  return (
    <>
      <Tabs
        tabs={[
          { value: "all", label: t.common.all },
          ...topics.map((x) => ({ value: x.slug, label: x.name })),
        ]}
        value={tab}
        onChange={setTab}
        wrap
        className="mt-8"
      />
      <ul className="mt-10 grid gap-x-5 gap-y-10 tab:grid-cols-2 desk:grid-cols-3">
        {articles
          .filter((a) => tab === "all" || a.topic.slug === tab)
          .map((a, i) => (
            <li key={a.slug} className="animate-rise min-w-0" style={{ animationDelay: `${i * 0.07}s` }}>
              <StoreLink href={`/journal/${a.slug}`} className="group block">
                <span className="relative block h-[258px] overflow-hidden rounded-[10px] bg-mist tab:h-[280px]">
                  <CoverImage
                    src={a.image}
                    position={a.position}
                    sizes="(min-width: 1200px) 420px, (min-width: 810px) 50vw, 100vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <h3 className="mt-5 truncate text-xl leading-[1.2] tracking-[-0.02em] tab:text-2xl">{a.title}</h3>
                <p className="mt-2 text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">{a.excerpt}</p>
                <p className="mt-5 text-sm leading-[1.2] tracking-[-0.02em] text-soft tab:text-lg">{a.date}</p>
              </StoreLink>
            </li>
          ))}
      </ul>
    </>
  );
}
