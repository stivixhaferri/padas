/**
 * Fills an empty CMS with the shop's starting content. Safe to run again: a content type
 * that already exists is left alone, along with everything edited since.
 *
 *   bun run cms:seed
 */
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

import { cleanData, cmsLocales, type EntryData, type Localized } from "@shop-app/api/cms/fields";
import { sanitizeHtml } from "@shop-app/api/cms/html";
import { ensureBucket } from "@shop-app/api/cms/storage";
import { systemTypes } from "@shop-app/api/cms/system-types";
import * as db from "@shop-app/db/cms";
import sharp from "sharp";

import { getSeedArticles, getSeedPolicies } from "../src/i18n/content";
import { getMessages } from "../src/i18n/server";
import { categories, collections } from "../src/lib/store/catalog";
import { bestSellers, products } from "../src/lib/store/products";

type Messages = ReturnType<typeof getMessages>;
const each = (read: (t: Messages, locale: (typeof cmsLocales)[number]) => string | undefined): Localized =>
  Object.fromEntries(cmsLocales.flatMap((l) => (read(getMessages(l), l) ? [[l, read(getMessages(l), l)]] : [])));

const ids = new Map<string, string>();
const ref = (type: string, slug: string) => {
  const id = ids.get(`${type}/${slug}`);
  if (!id) throw new Error(`Missing ${type}/${slug}`);
  return id;
};
const toSlug = (s: string) => s.toLowerCase().replaceAll(" ", "-");

type Rows = { slug: string; data: EntryData }[];
const topicNames = ["Buying Guide", "Style Guide", "Fashion"] as const;
const categoryOrder = ["jacket", "t-shirt", "hoodie", "pants", "sweater", "cardigan"];
const menuImages: Record<string, string> = {
  men: "EhVYFFKbGSpB5q7krFlne0SOECc",
  women: "xISthvfmHtNypA9nkhvYcuj2uU",
  kid: "O0ppIRFTuMZe4y4ACekpKtyGUek",
  "best-sellers": "78WxBGE4lxHgh1hS0CoX77QLHrI",
};

const seeds: Record<string, () => Rows> = {
  categories: () =>
    categoryOrder.map((slug) => {
      const c = categories.find((x) => x.slug === slug)!;
      const key = products.find((p) => p.category.toLowerCase() === slug)!.category;
      return {
        slug,
        data: {
          name: each((t) => t.category[key]),
          plural: each((t) => t.categoryPlural[key]),
          title: each((t) => t.categoryPages[c.slug].title),
          description: each((t) => t.categoryPages[c.slug].description),
          image: c.image,
          imagePosition: c.position,
          showInMenu: slug !== "cardigan",
        },
      };
    }),
  collections: () =>
    collections
      .filter((c) => c.slug !== "all")
      .map((c) => ({
        slug: c.slug,
        data: {
          name: each((t) => t.collectionPages[c.slug].label),
          hero: each((t) => t.collectionPages[c.slug].hero),
          title: each((t) => t.collectionPages[c.slug].title),
          description: each((t) => t.collectionPages[c.slug].description),
          image: c.image,
          imagePosition: c.position,
          menuImage: menuImages[c.slug] ? `/store/images/${menuImages[c.slug]}.webp` : null,
          showInMenu: true,
        },
      })),
  topics: () => topicNames.map((name) => ({ slug: toSlug(name), data: { name: each((t) => t.journal.categories[name]) } })),
  products: () =>
    products.map((p) => ({
      slug: p.slug,
      data: {
        name: each((t, l) => (l === "en" ? p.name : t.products[p.slug]?.name)),
        description: each((t, l) => (l === "en" ? p.description : t.products[p.slug]?.description)),
        price: p.price,
        compareAt: p.compareAt,
        stock: p.stock,
        category: ref("categories", p.category.toLowerCase()),
        collections: p.collections.map((c) => ref("collections", c)),
        sizes: p.sizes,
        colors: p.colors.map((c) => ({
          name: each((t, l) => (l === "en" ? c.name : t.colors[c.name])),
          hex: c.hex,
          images: c.images,
        })),
        rank: bestSellers.indexOf(p) + 1,
      },
    })),
  posts: () =>
    getSeedArticles("en").map((a) => {
      const text = (key: "title" | "excerpt" | "body") =>
        each((_, l) => getSeedArticles(l).find((x) => x.slug === a.slug)?.[key]);
      return {
        slug: a.slug,
        data: {
          title: text("title"),
          excerpt: text("excerpt"),
          body: text("body"),
          topic: ref("topics", toSlug(a.category)),
          date: new Date(`${a.date} UTC`).toISOString().slice(0, 10),
          image: a.image,
          imagePosition: a.position,
        },
      };
    }),
  pages: () =>
    getSeedPolicies("en").map((p) => {
      const text = (key: "title" | "excerpt" | "body") =>
        each((_, l) => getSeedPolicies(l).find((x) => x.slug === p.slug)?.[key]);
      return { slug: p.slug, data: { title: text("title"), excerpt: text("excerpt"), body: text("body"), showInFooter: true } };
    }),
};

// Types that others link to come first.
for (const slug of ["categories", "collections", "topics", "products", "posts", "pages"]) {
  const index = systemTypes.findIndex((t) => t.slug === slug);
  const def = systemTypes[index]!;
  const existing = await db.getType(slug);
  if (existing) {
    for (const e of await db.listEntries(existing.id)) ids.set(`${slug}/${e.slug}`, e.id);
    console.log(`${slug}: already there, left as is`);
    continue;
  }
  const rows = seeds[slug]!().map((row) => {
    const { data, errors } = cleanData(def.fields, row.data, { publish: true, sanitizeHtml });
    if (Object.keys(errors).length) throw new Error(`${slug}/${row.slug}: ${JSON.stringify(errors)}`);
    return { ...row, data };
  });
  const type = await db.createType({ ...def, system: true, position: index + 1 });
  for (const [i, row] of rows.entries()) {
    const e = await db.insertEntry({ typeId: type.id, ...row, status: "published", position: i + 1 });
    ids.set(`${slug}/${e.slug}`, e.id);
  }
  console.log(`${slug}: ${rows.length} entries`);
}

// Make the bundled photos selectable in the media library.
const folder = join(process.cwd(), "public/store/images");
const known = new Set((await db.listMedia()).map((m) => m.url));
let added = 0;
for (const name of await readdir(folder)) {
  const url = `/store/images/${name}`;
  if (known.has(url) || !/\.(webp|png|jpe?g)$/.test(name)) continue;
  const [{ width, height }, { size }] = await Promise.all([sharp(join(folder, name)).metadata(), stat(join(folder, name))]);
  const owner = products.find((p) => p.colors.some((c) => c.images.includes(url)));
  await db.insertMedia({ url, name: owner ? `${owner.name}` : name, alt: owner?.name ?? "", width, height, size });
  added++;
}
console.log(`media: ${added} files added`);
await ensureBucket();
console.log("storage: bucket ready");
process.exit(0);
