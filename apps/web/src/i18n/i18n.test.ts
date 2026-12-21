import { describe, expect, it } from "vitest";

import { articles, policies } from "../lib/store/content";
import { products } from "../lib/store/products";
import { localePath, matchLocale, stripLocale } from "./config";
import { de as deContent } from "./content/de";
import { es as esContent } from "./content/es";
import { fr as frContent } from "./content/fr";
import { de } from "./messages/de";
import { en } from "./messages/en";
import { es } from "./messages/es";
import { fr } from "./messages/fr";

describe("locale routing", () => {
  it("prefixes every language except English", () => {
    expect(localePath("en", "/about")).toBe("/about");
    expect(localePath("es", "/")).toBe("/es");
    expect(localePath("de", "/shop/category/all")).toBe("/de/shop/category/all");
  });

  it("leaves external and app-area links alone", () => {
    expect(localePath("fr", "https://instagram.com")).toBe("https://instagram.com");
    expect(localePath("fr", "/login")).toBe("/login");
  });

  it("strips the prefix again", () => {
    expect(stripLocale("/es")).toBe("/");
    expect(stripLocale("/es/product/classic-hoodie")).toBe("/product/classic-hoodie");
    expect(stripLocale("/essentials")).toBe("/essentials");
  });

  it("honours Accept-Language weights and falls back to English", () => {
    expect(matchLocale("it,fr-CA;q=0.8,de;q=0.9")).toBe("de");
    expect(matchLocale("ja")).toBe("en");
    expect(matchLocale("es;q=0")).toBe("en");
    expect(matchLocale(null)).toBe("en");
  });
});

const placeholders = (value: unknown, path = ""): string[] =>
  typeof value === "string"
    ? [`${path}:${(value.match(/\{\w+\}/g) ?? []).sort().join()}`]
    : Object.entries(value as object).flatMap(([k, v]) => placeholders(v, `${path}.${k}`));

describe.each([
  ["es", es, esContent],
  ["fr", fr, frContent],
  ["de", de, deContent],
])("%s translation", (_, messages, content) => {
  it("has the same entries and placeholders as English", () => {
    const strip = ({ products: _p, colors: _c, ...rest }: typeof en) => rest;
    expect(placeholders(strip(messages))).toEqual(placeholders(strip(en)));
  });

  it("covers every product and colour", () => {
    expect(Object.keys(messages.products).sort()).toEqual(products.map((p) => p.slug).sort());
    const colors = new Set(products.flatMap((p) => p.colors.map((c) => c.name)));
    expect(Object.keys(messages.colors).sort()).toEqual([...colors].sort());
  });

  it("covers every article and policy with the same number of headings", () => {
    const headings = (text = "") => (text.match(/^# |<h2>/gm) ?? []).length;
    for (const a of articles) expect(headings(content.articles[a.slug]?.body)).toBe(headings(a.body.replaceAll("<h2>", "\n<h2>")));
    for (const p of policies) expect(headings(content.policies[p.slug]?.body)).toBe(headings(p.body.replaceAll("<h2>", "\n<h2>")));
  });
});
