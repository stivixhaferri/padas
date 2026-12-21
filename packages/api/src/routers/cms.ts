import * as db from "@shop-app/db/cms";
import { TRPCError } from "@trpc/server";
import { hashPassword } from "better-auth/crypto";
import { revalidateTag } from "next/cache";
import { z } from "zod";

import {
  checkFieldChange,
  cleanData,
  entryTitle,
  fieldDefs,
  parseFields,
  toSlug,
  type EntryData,
  type FieldDef,
} from "../cms/fields";
import { sanitizeHtml } from "../cms/html";
import { removeObject } from "../cms/storage";
import { adminProcedure, protectedProcedure, router } from "../index";

/** Storefront pages are cached with this tag, so a save shows up on the next visit. */
export const CMS_TAG = "cms";
const refreshStore = () => revalidateTag(CMS_TAG, { expire: 0 });

const bad = (message: string) => new TRPCError({ code: "BAD_REQUEST", message });
const missing = (what: string) => new TRPCError({ code: "NOT_FOUND", message: `${what} not found` });

const slugInput = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");
const typeMeta = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  singular: z.string().trim().min(1, "Singular name is required").max(60),
  description: z.string().trim().max(300).default(""),
  icon: z.string().max(40).default("file"),
});
const ids = z.array(z.guid()).min(1).max(500);
const status = z.enum(["draft", "published"]);

/** Page slugs that already belong to a storefront route. */
const RESERVED_PAGES = new Set(
  "about contact journal product search shop wishlist login dashboard api store en es fr de".split(" "),
);

async function loadType(slug: string) {
  const type = await db.getType(slug);
  if (!type) throw missing("Content type");
  return { ...type, fields: parseFields(type.fields) };
}

async function assertSlug(type: { id: string; slug: string }, slug: string, exceptId?: string) {
  if (type.slug === "pages" && RESERVED_PAGES.has(slug)) throw bad(`“/${slug}” is already used by the shop`);
  if ((type.slug === "categories" || type.slug === "collections") && slug === "all") {
    throw bad("“all” is reserved for the page that lists every product");
  }
  if (await db.slugTaken(type.id, slug, exceptId)) throw bad(`Another entry already uses the address “${slug}”`);
}

function assertComplete(fields: FieldDef[], data: EntryData, name: string) {
  const { errors } = cleanData(fields, data, { publish: true, sanitizeHtml });
  const first = Object.values(errors)[0];
  if (first) throw bad(`“${name}” cannot be published yet: ${first}`);
}

/** Entries that are linked from elsewhere must not vanish from under those links. */
async function assertUnused(entryIds: string[]) {
  for (const id of entryIds) {
    const usage = await db.findUsage(id, entryIds);
    if (usage.length) {
      const names = usage.slice(0, 3).map((u) => u.slug).join(", ");
      throw bad(`Still used by ${usage.length} ${usage.length === 1 ? "entry" : "entries"} (${names}). Change those first`);
    }
  }
}

const types = router({
  list: protectedProcedure.query(async () => {
    const [rows, counts] = await Promise.all([db.listTypes(), db.countEntries()]);
    return rows.map((r) => ({
      ...r,
      fields: parseFields(r.fields),
      entries: counts.filter((c) => c.typeId === r.id).reduce((n, c) => n + c.n, 0),
    }));
  }),
  create: adminProcedure.input(typeMeta.extend({ slug: slugInput })).mutation(async ({ input }) => {
    if (await db.getType(input.slug)) throw bad("A content type with this address already exists");
    // Every type starts with a title, so its entries have something to be called.
    const fields: FieldDef[] = [{ key: "title", label: "Title", type: "text", required: true, localized: true }];
    return db.createType({ ...input, fields });
  }),
  update: adminProcedure.input(typeMeta.extend({ slug: slugInput })).mutation(async ({ input: { slug, ...meta } }) => {
    await db.updateType((await loadType(slug)).id, meta);
  }),
  saveFields: adminProcedure
    .input(z.object({ slug: slugInput, fields: fieldDefs }))
    .mutation(async ({ input }) => {
      const type = await loadType(input.slug);
      const problem = checkFieldChange(type.fields, input.fields);
      if (problem) throw bad(problem);
      const known = new Set((await db.listTypes()).map((t) => t.slug));
      for (const f of input.fields) {
        if (f.type === "relation" && !known.has(f.target!)) throw bad(`“${f.label}” links to an unknown content type`);
      }
      await db.updateType(type.id, { fields: input.fields });
      refreshStore();
    }),
  remove: adminProcedure.input(z.object({ slug: slugInput })).mutation(async ({ input }) => {
    const type = await loadType(input.slug);
    if (type.system) throw bad("The shop needs this content type, so it cannot be deleted");
    const linked = (await db.listTypes()).find((t) =>
      parseFields(t.fields).some((f) => f.type === "relation" && f.target === type.slug),
    );
    if (linked) throw bad(`“${linked.name}” has a field that links to this type. Remove that field first`);
    await db.deleteType(type.id);
    refreshStore();
  }),
});

const entries = router({
  list: protectedProcedure.input(z.object({ type: slugInput })).query(async ({ input }) => {
    const type = await loadType(input.type);
    const rows = await db.listEntries(type.id);
    return rows.map((r) => ({ ...r, title: entryTitle(type.fields, r.data, r.slug) }));
  }),
  get: protectedProcedure.input(z.object({ id: z.guid() })).query(async ({ input }) => {
    return (await db.getEntry(input.id)) ?? null;
  }),
  /** Creates an entry when `id` is missing. Returns field errors instead of throwing them. */
  save: protectedProcedure
    .input(
      z.object({
        type: slugInput,
        id: z.guid().optional(),
        slug: z.string().max(80),
        status,
        position: z.number().int().min(0).max(100_000).optional(),
        data: z.record(z.string(), z.unknown()),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const type = await loadType(input.type);
      const existing = input.id ? await db.getEntry(input.id) : undefined;
      if (input.id && existing?.typeId !== type.id) throw missing("Entry");

      const { data, errors } = cleanData(type.fields, input.data, {
        publish: input.status === "published",
        sanitizeHtml,
      });
      if (Object.keys(errors).length) return { ok: false as const, errors };

      const slug = toSlug(input.slug) || toSlug(entryTitle(type.fields, data, ""));
      if (!slug) return { ok: false as const, errors: { slug: "Add a title or an address" } };
      await assertSlug(type, slug, existing?.id);

      const values = {
        slug,
        status: input.status,
        // Keep values of removed fields, so adding a field back restores them.
        data: { ...existing?.data, ...data },
        updatedBy: ctx.session.user.id,
        ...(input.position !== undefined && { position: input.position }),
      };
      const row = existing
        ? await db.updateEntry(existing.id, values)
        : await db.insertEntry({ typeId: type.id, ...values });
      if (!row) throw missing("Entry");
      refreshStore();
      return { ok: true as const, id: row.id, slug: row.slug };
    }),
  setStatus: protectedProcedure
    .input(z.object({ type: slugInput, ids, status }))
    .mutation(async ({ ctx, input }) => {
      const type = await loadType(input.type);
      const rows = (await db.getEntries(input.ids)).filter((r) => r.typeId === type.id);
      if (input.status === "published") {
        for (const r of rows) assertComplete(type.fields, r.data, entryTitle(type.fields, r.data, r.slug));
      }
      for (const r of rows) await db.updateEntry(r.id, { status: input.status, updatedBy: ctx.session.user.id });
      refreshStore();
    }),
  duplicate: protectedProcedure.input(z.object({ id: z.guid() })).mutation(async ({ ctx, input }) => {
    const source = await db.getEntry(input.id);
    if (!source) throw missing("Entry");
    let slug = `${source.slug.slice(0, 70)}-copy`;
    for (let n = 2; await db.slugTaken(source.typeId, slug); n++) slug = `${source.slug.slice(0, 70)}-copy-${n}`;
    const row = await db.insertEntry({
      typeId: source.typeId,
      slug,
      data: source.data,
      status: "draft",
      updatedBy: ctx.session.user.id,
    });
    return { id: row.id };
  }),
  remove: protectedProcedure.input(z.object({ ids })).mutation(async ({ input }) => {
    await assertUnused(input.ids);
    await db.deleteEntries(input.ids);
    refreshStore();
  }),
});

const amount = z.number().min(0).max(1_000_000).transform((n) => Math.round(n * 100) / 100);
const prices = router({
  save: protectedProcedure
    .input(z.array(z.object({ id: z.guid(), price: amount, compareAt: amount.nullable() })).min(1).max(1000))
    .mutation(async ({ ctx, input }) => {
      const type = await loadType("products");
      const own = new Set((await db.getEntries(input.map((r) => r.id))).filter((r) => r.typeId === type.id).map((r) => r.id));
      if (input.some((r) => !own.has(r.id))) throw missing("Product");
      await db.patchEntries(
        input.map(({ id, price, compareAt }) => ({ id, patch: { price, compareAt } })),
        ctx.session.user.id,
      );
      refreshStore();
    }),
});

const media = router({
  list: protectedProcedure.query(() => db.listMedia()),
  update: protectedProcedure
    .input(z.object({ id: z.guid(), name: z.string().trim().min(1).max(200), alt: z.string().trim().max(300) }))
    .mutation(async ({ input: { id, ...values } }) => {
      await db.updateMedia(id, values);
    }),
  remove: protectedProcedure.input(z.object({ id: z.guid() })).mutation(async ({ input }) => {
    const file = await db.getMedia(input.id);
    if (!file) throw missing("File");
    const usage = await db.findUsage(file.url);
    if (usage.length) throw bad(`Still used by ${usage.slice(0, 3).map((u) => u.slug).join(", ")}. Change it there first`);
    if (file.path) await removeObject(file.path);
    await db.deleteMedia(file.id);
  }),
});

const role = z.enum(["admin", "editor"]);
const team = router({
  list: adminProcedure.query(() => db.listUsers()),
  add: adminProcedure
    .input(
      z.object({
        name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
        email: z.email("Enter a valid email address").transform((e) => e.toLowerCase()),
        password: z.string().min(8, "Password must be at least 8 characters").max(128),
        role,
      }),
    )
    .mutation(async ({ input: { password, ...user } }) => {
      if (await db.emailTaken(user.email)) throw bad("This email already has an account");
      await db.createUser({ ...user, passwordHash: await hashPassword(password) });
    }),
  // Admins cannot demote or remove themselves, so there is always at least one.
  setRole: adminProcedure.input(z.object({ id: z.string(), role })).mutation(async ({ ctx, input }) => {
    if (input.id === ctx.session.user.id) throw bad("You cannot change your own role");
    await db.setUserRole(input.id, input.role);
  }),
  remove: adminProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    if (input.id === ctx.session.user.id) throw bad("You cannot remove yourself");
    await db.deleteUser(input.id);
  }),
});

export const cmsRouter = router({
  types,
  entries,
  prices,
  media,
  team,
  recent: protectedProcedure.query(async () =>
    (await db.recentEntries(8)).map(({ fields, data, ...r }) => ({
      ...r,
      title: entryTitle(parseFields(fields), data, r.slug),
    })),
  ),
});
