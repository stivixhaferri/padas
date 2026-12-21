import { articles, policies, type SeedArticle, type SeedPolicy } from "@/lib/store/content";

import type { Locale } from "../config";
import { formatDate } from "../format";
import { de } from "./de";
import { es } from "./es";
import { fr } from "./fr";

type Text = { title: string; excerpt: string; body: string };
/**
 * Starting copy for one language, imported once by `scripts/seed-cms.ts`; the live copy is
 * edited in the dashboard. Bodies use one block per line: `# heading`, `- list item`,
 * anything else is a paragraph. English lives in `lib/store/content.ts`.
 */
export type ContentTranslation = {
  effectiveDate: string;
  website: string;
  articles: Record<string, Text>;
  policies: Record<string, Text>;
};

const translations: Partial<Record<Locale, ContentTranslation>> = { es, fr, de };

/** Input is trusted copy from this folder, so only `&` needs escaping. */
function toHtml(source: string, numbered = false) {
  let section = 0;
  return source
    .trim()
    .replaceAll("&", "&amp;")
    .split("\n")
    .map((line) => {
      if (line.startsWith("# ")) return `<h2>${numbered ? `${++section}. ` : ""}${line.slice(2)}</h2>`;
      if (line.startsWith("- ")) return `<li>${line.slice(2)}</li>`;
      return `<p>${line}</p>`;
    })
    .join("")
    .replace(/(<li>.*?<\/li>)+/g, "<ul>$&</ul>");
}

export const getSeedArticles = (locale: Locale): SeedArticle[] =>
  articles.map((a) => {
    const text = translations[locale]?.articles[a.slug];
    return { ...a, ...(text && { ...text, body: toHtml(text.body) }) };
  });

const POLICY_DATE = "2026-06-25";

export const getSeedPolicies = (locale: Locale): SeedPolicy[] =>
  policies.map((policy) => {
    const t = translations[locale];
    const text = t?.policies[policy.slug];
    if (!t || !text) return policy;
    return {
      ...policy,
      title: text.title,
      excerpt: text.excerpt,
      body:
        `<p><strong>${t.effectiveDate}:</strong> ${formatDate(POLICY_DATE, locale, "long")}</p>` +
        toHtml(text.body, true) +
        `<p><strong>Instagram:</strong> @padas.shoes<br><strong>${t.website}:</strong> https://padas.al</p>`,
    };
  });
