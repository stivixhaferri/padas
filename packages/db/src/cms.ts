import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";

import { db } from "./index";
import { account, user } from "./schema/auth";
import { contentType, entry, media } from "./schema/cms";

export type ContentTypeRow = typeof contentType.$inferSelect;
export type EntryRow = typeof entry.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type EntryStatus = EntryRow["status"];

/* ---------- Content types ---------- */

export const listTypes = () =>
  db.select().from(contentType).orderBy(asc(contentType.position), asc(contentType.name));

export const getType = async (slug: string) =>
  (await db.select().from(contentType).where(eq(contentType.slug, slug)))[0];

export async function createType(values: typeof contentType.$inferInsert) {
  const [{ max } = { max: 0 }] = await db
    .select({ max: sql<number>`coalesce(max(${contentType.position}), 0)::int` })
    .from(contentType);
  const [row] = await db
    .insert(contentType)
    .values({ position: max + 1, ...values })
    .returning();
  return row!;
}

export const updateType = async (
  id: string,
  values: Partial<Pick<ContentTypeRow, "name" | "singular" | "description" | "icon" | "fields">>,
) => (await db.update(contentType).set(values).where(eq(contentType.id, id)).returning())[0];

export const deleteType = (id: string) => db.delete(contentType).where(eq(contentType.id, id));

/* ---------- Entries ---------- */

export const listEntries = (typeId: string) =>
  db.select().from(entry).where(eq(entry.typeId, typeId)).orderBy(asc(entry.position), asc(entry.createdAt));

/** Everything the storefront needs, in one query. */
export const listPublished = () =>
  db
    .select({ id: entry.id, type: contentType.slug, slug: entry.slug, data: entry.data })
    .from(entry)
    .innerJoin(contentType, eq(entry.typeId, contentType.id))
    .where(eq(entry.status, "published"))
    .orderBy(asc(entry.position), asc(entry.createdAt));

export const getEntry = async (id: string) =>
  (await db.select().from(entry).where(eq(entry.id, id)))[0];

export const getEntries = (ids: string[]) =>
  ids.length ? db.select().from(entry).where(inArray(entry.id, ids)) : Promise.resolve([]);

export async function slugTaken(typeId: string, slug: string, exceptId?: string) {
  const rows = await db
    .select({ id: entry.id })
    .from(entry)
    .where(and(eq(entry.typeId, typeId), eq(entry.slug, slug), exceptId ? ne(entry.id, exceptId) : undefined));
  return rows.length > 0;
}

export async function insertEntry(values: typeof entry.$inferInsert) {
  const [{ max } = { max: 0 }] = await db
    .select({ max: sql<number>`coalesce(max(${entry.position}), 0)::int` })
    .from(entry)
    .where(eq(entry.typeId, values.typeId));
  const [row] = await db
    .insert(entry)
    .values({ position: max + 1, ...values })
    .returning();
  return row!;
}

export const updateEntry = async (
  id: string,
  values: Partial<Pick<EntryRow, "slug" | "status" | "position" | "data" | "updatedBy">>,
) => (await db.update(entry).set(values).where(eq(entry.id, id)).returning())[0];

/** Merges `patch` into the entries' data in one transaction. */
export const patchEntries = (rows: { id: string; patch: Record<string, unknown> }[], updatedBy: string) =>
  db.transaction(async (tx) => {
    for (const { id, patch } of rows) {
      await tx
        .update(entry)
        .set({ data: sql`${entry.data} || ${JSON.stringify(patch)}::jsonb`, updatedBy })
        .where(eq(entry.id, id));
    }
  });

export const deleteEntries = (ids: string[]) => db.delete(entry).where(inArray(entry.id, ids));

/** Entries whose data mentions `text`, such as another entry's id or an image URL. */
export const findUsage = (text: string, exceptIds: string[] = []) =>
  db
    .select({ id: entry.id, slug: entry.slug })
    .from(entry)
    .where(
      and(
        sql`position(${JSON.stringify(text)} in ${entry.data}::text) > 0`,
        exceptIds.length ? sql`${entry.id} not in ${exceptIds}` : undefined,
      ),
    );

export const countEntries = () =>
  db
    .select({ typeId: entry.typeId, status: entry.status, n: count() })
    .from(entry)
    .groupBy(entry.typeId, entry.status);

export const recentEntries = (limit: number) =>
  db
    .select({
      id: entry.id,
      type: contentType.slug,
      typeName: contentType.singular,
      fields: contentType.fields,
      slug: entry.slug,
      status: entry.status,
      data: entry.data,
      updatedAt: entry.updatedAt,
      by: user.name,
    })
    .from(entry)
    .innerJoin(contentType, eq(entry.typeId, contentType.id))
    .leftJoin(user, eq(entry.updatedBy, user.id))
    .orderBy(desc(entry.updatedAt))
    .limit(limit);

/* ---------- Media ---------- */

export const listMedia = () => db.select().from(media).orderBy(desc(media.createdAt), asc(media.name));
export const getMedia = async (id: string) => (await db.select().from(media).where(eq(media.id, id)))[0];
export const insertMedia = async (values: typeof media.$inferInsert) =>
  (await db.insert(media).values(values).returning())[0]!;
export const updateMedia = (id: string, values: Partial<Pick<MediaRow, "alt" | "name">>) =>
  db.update(media).set(values).where(eq(media.id, id));
export const deleteMedia = (id: string) => db.delete(media).where(eq(media.id, id));

/* ---------- Team ---------- */

export const countUsers = () => db.$count(user);
export const listUsers = () =>
  db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt })
    .from(user)
    .orderBy(asc(user.createdAt));

export const createUser = (values: { name: string; email: string; role: string; passwordHash: string }) =>
  db.transaction(async (tx) => {
    const id = crypto.randomUUID();
    await tx.insert(user).values({ id, name: values.name, email: values.email, role: values.role });
    await tx.insert(account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: values.passwordHash,
      updatedAt: new Date(),
    });
    return id;
  });
export const emailTaken = async (email: string) => (await db.$count(user, eq(user.email, email))) > 0;
export const setUserRole = (id: string, role: string) => db.update(user).set({ role }).where(eq(user.id, id));
/** Sessions and credentials go with the account. */
export const deleteUser = (id: string) => db.delete(user).where(eq(user.id, id));
