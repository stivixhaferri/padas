import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const entryStatus = pgEnum("cms_entry_status", ["draft", "published"]);

/** A kind of content (products, posts, ...). `fields` is the schema editors build in the dashboard. */
export const contentType = pgTable("cms_type", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  singular: text("singular").notNull(),
  description: text("description").default("").notNull(),
  icon: text("icon").default("file").notNull(),
  position: integer("position").default(0).notNull(),
  /** Used by the storefront, so it cannot be deleted. */
  system: boolean("system").default(false).notNull(),
  /** `FieldDef[]`, defined and validated in `@shop-app/api/cms/fields`. */
  fields: jsonb("fields").$type<unknown[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
}).enableRLS();

export const entry = pgTable(
  "cms_entry",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    typeId: uuid("type_id")
      .notNull()
      .references(() => contentType.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    status: entryStatus("status").default("draft").notNull(),
    position: integer("position").default(0).notNull(),
    /** Field values by field key. Translatable values are `{ en, es, fr, de }`. */
    data: jsonb("data").$type<Record<string, unknown>>().default({}).notNull(),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("cms_entry_type_slug_idx").on(table.typeId, table.slug),
    index("cms_entry_updated_idx").on(table.updatedAt),
  ],
).enableRLS();

export const media = pgTable("cms_media", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** What content stores: a full storage URL, or a path under `/store` for bundled files. */
  url: text("url").notNull().unique(),
  /** Object path in the storage bucket; empty for files bundled with the app. */
  path: text("path"),
  name: text("name").notNull(),
  alt: text("alt").default("").notNull(),
  size: integer("size").default(0).notNull(),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}).enableRLS();
