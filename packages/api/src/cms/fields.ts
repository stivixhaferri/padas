import { z } from "zod";

/**
 * The field engine: what kinds of field exist, how definitions are validated, and how
 * values are cleaned before they are stored. Pure, so the dashboard shares it.
 */

export const cmsLocales = ["en", "es", "fr", "de"] as const;
export type CmsLocale = (typeof cmsLocales)[number];
export type Localized<T = string> = Partial<Record<CmsLocale, T>>;

export const fieldTypes = [
  "text",
  "textarea",
  "richtext",
  "number",
  "price",
  "boolean",
  "select",
  "tags",
  "date",
  "color",
  "url",
  "image",
  "gallery",
  "relation",
  "repeater",
] as const;
export type FieldType = (typeof fieldTypes)[number];

/** Types whose value can differ per language. */
export const canLocalize = (type: FieldType) => type === "text" || type === "textarea" || type === "richtext";
/** Types that can be printed as a line on the product page. */
export const canShowInStore = (type: FieldType) =>
  ["text", "textarea", "number", "price", "boolean", "select", "tags", "date"].includes(type);

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  help?: string;
  required?: boolean;
  /** One value per language. */
  localized?: boolean;
  /** select */
  options?: string[];
  /** select and relation: allow several values. */
  multiple?: boolean;
  /** relation: slug of the content type to pick from. */
  target?: string;
  /** repeater: the fields of each item. */
  fields?: FieldDef[];
  /** Show the value on the product page. */
  showInStore?: boolean;
  /** Label shown to customers, when it differs from `label` or by language. */
  storeLabel?: Localized;
  /** The storefront depends on this field: it can be relabelled but not removed. */
  locked?: boolean;
};

const localizedText = z.partialRecord(z.enum(cmsLocales), z.string().trim().max(200));

export const fieldDef: z.ZodType<FieldDef, FieldDef> = z.lazy(() =>
  z
    .object({
      key: z
        .string()
        .regex(/^[a-z][a-zA-Z0-9]{0,39}$/, "Use letters and numbers only, starting with a lowercase letter"),
      label: z.string().trim().min(1, "Give the field a name").max(60),
      type: z.enum(fieldTypes),
      help: z.string().trim().max(300).optional(),
      required: z.boolean().optional(),
      localized: z.boolean().optional(),
      options: z.array(z.string().trim().min(1).max(100)).max(200).optional(),
      multiple: z.boolean().optional(),
      target: z.string().max(60).optional(),
      fields: fieldDefs.optional(),
      showInStore: z.boolean().optional(),
      storeLabel: localizedText.optional(),
      locked: z.boolean().optional(),
    })
    .superRefine((f, ctx) => {
      const fail = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      if (f.type === "select" && !f.options?.length) fail("options", `Add at least one option to “${f.label}”`);
      if (f.type === "relation" && !f.target) fail("target", `Choose what “${f.label}” links to`);
      if (f.type === "repeater" && !f.fields?.length) fail("fields", `Add at least one field inside “${f.label}”`);
      if (f.localized && !canLocalize(f.type)) fail("localized", `“${f.label}” cannot be translated`);
    }),
);

export const fieldDefs: z.ZodType<FieldDef[], FieldDef[]> = z.lazy(() =>
  z
    .array(fieldDef)
    .max(100)
    .superRefine((fields, ctx) => {
      const seen = new Set<string>();
      for (const { key } of fields) {
        if (seen.has(key)) ctx.addIssue({ code: "custom", message: `Two fields use the key “${key}”` });
        seen.add(key);
      }
    }),
);

/** Reads stored definitions without trusting their shape. */
export const parseFields = (value: unknown): FieldDef[] => fieldDefs.parse(value);

/**
 * Checks an edited field list against the stored one. Keys and types are fixed once a field
 * exists, because stored values depend on them. Returns a message, or null when it is fine.
 */
export function checkFieldChange(before: FieldDef[], after: FieldDef[]): string | null {
  const next = new Map(after.map((f) => [f.key, f]));
  for (const old of before) {
    const now = next.get(old.key);
    if (!now) {
      if (old.locked) return `“${old.label}” is used by the shop and cannot be removed`;
      continue;
    }
    if (now.type !== old.type) return `The type of “${old.label}” cannot change. Add a new field instead`;
    if (old.type === "relation" && now.target !== old.target) return `“${old.label}” cannot link to something else`;
    if (old.locked) {
      if (!now.locked || Boolean(now.multiple) !== Boolean(old.multiple) || (old.required && !now.required)) {
        return `“${old.label}” is used by the shop, so only its name, help text and translation can change`;
      }
    }
    if (old.type === "repeater") {
      const inner = checkFieldChange(old.fields ?? [], now.fields ?? []);
      if (inner) return inner;
    }
  }
  const known = new Map(before.map((f) => [f.key, f]));
  for (const f of after) {
    if (f.locked && !known.get(f.key)?.locked) return "New fields cannot be locked";
  }
  return null;
}

/* ---------- Values ---------- */

export type EntryData = Record<string, unknown>;

/** Turns "Product name" into "productName". */
export function toKey(label: string) {
  const words = label
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(" ");
  const key = words
    .map((w, i) => (i ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join("")
    .replace(/^[0-9]+/, "");
  return key.slice(0, 40);
}

/** Turns "Summer Édition" into "summer-edition". */
export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

/** Reads a text value in one language, falling back to English. Accepts plain strings. */
export function readText(value: unknown, locale: CmsLocale = "en"): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const map = value as Localized;
    return map[locale] || map.en || "";
  }
  return "";
}

/** A short name for lists: the first text field, or the slug. */
export function entryTitle(fields: FieldDef[], data: EntryData, slug: string) {
  const field = fields.find((f) => f.type === "text");
  return (field && readText(data[field.key]).trim()) || slug;
}

export const emptyValue = (f: FieldDef): unknown => {
  if (f.localized) return {};
  switch (f.type) {
    case "boolean":
      return false;
    case "tags":
    case "gallery":
    case "repeater":
      return [];
    case "select":
    case "relation":
      return f.multiple ? [] : null;
    default:
      return null;
  }
};

export type CleanResult = { data: EntryData; errors: Record<string, string> };
type Options = {
  /** Enforce required fields. Drafts may be incomplete. */
  publish: boolean;
  sanitizeHtml: (html: string) => string;
};

const isBlankHtml = (html: string) => !/<(img|hr)\b/i.test(html) && !html.replace(/<[^>]*>|&nbsp;|\s/g, "");
const strings = (v: unknown) =>
  Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean))] : [];
/** Only links and images a browser can open safely; no `javascript:` or `data:`. */
export const isSafeUrl = (v: string) => /^(https?:\/\/|\/(?!\/)|mailto:|tel:)\S*$/i.test(v);

/**
 * Validates values against the field list and returns only known, well-formed data.
 * `errors` is keyed by path, such as `colors.0.name`.
 */
export function cleanData(fields: FieldDef[], input: EntryData, options: Options, prefix = ""): CleanResult {
  const data: EntryData = {};
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const path = prefix + f.key;
    const { value, error } = cleanValue(f, input[f.key], options, path, errors);
    data[f.key] = value;
    if (error) errors[path] = error;
    else if (options.publish && f.required && isEmpty(value)) errors[path] ??= `${f.label} is required`;
  }
  return { data, errors };
}

function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined || value === "") return true;
  if (Array.isArray(value)) return value.length === 0;
  // Translated text needs at least the English version; the rest falls back to it.
  if (typeof value === "object") return !(value as Localized).en;
  return false;
}

function cleanValue(
  f: FieldDef,
  raw: unknown,
  options: Options,
  path: string,
  errors: Record<string, string>,
): { value: unknown; error?: string } {
  const text = (v: unknown) => {
    if (typeof v !== "string") return "";
    if (f.type !== "richtext") return v.trim();
    const html = options.sanitizeHtml(v);
    return isBlankHtml(html) ? "" : html;
  };
  switch (f.type) {
    case "text":
    case "textarea":
    case "richtext": {
      if (!f.localized) return { value: text(readText(raw)) };
      // Turning translation on keeps what was already written, as English.
      const source: Localized = typeof raw === "string" ? { en: raw } : ((raw ?? {}) as Localized);
      const value: Localized = {};
      for (const l of cmsLocales) {
        const t = text(source[l]);
        if (t) value[l] = t;
      }
      return { value };
    }
    case "number":
    case "price": {
      if (raw === null || raw === undefined || raw === "") return { value: null };
      const n = Number(raw);
      if (!Number.isFinite(n)) return { value: null, error: `${f.label} must be a number` };
      if (f.type === "price") {
        if (n < 0) return { value: null, error: `${f.label} cannot be negative` };
        return { value: Math.round(n * 100) / 100 };
      }
      return { value: n };
    }
    case "boolean":
      return { value: raw === true };
    case "select": {
      const chosen = (f.multiple ? strings(raw) : strings([raw])).filter((v) => f.options?.includes(v));
      return { value: f.multiple ? chosen : (chosen[0] ?? null) };
    }
    case "tags":
      return { value: strings(raw) };
    case "relation": {
      const ids = (f.multiple ? strings(raw) : strings([raw])).filter((v) => z.guid().safeParse(v).success);
      return { value: f.multiple ? ids : (ids[0] ?? null) };
    }
    case "date": {
      const v = text(raw);
      if (!v) return { value: null };
      const valid = /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
      return valid ? { value: v } : { value: null, error: `${f.label} is not a valid date` };
    }
    case "color": {
      const v = text(raw).toLowerCase();
      if (!v) return { value: null };
      return /^#[0-9a-f]{6}$/.test(v) ? { value: v } : { value: null, error: `${f.label} must look like #1a2b3c` };
    }
    case "url":
    case "image": {
      const v = text(raw);
      if (!v) return { value: null };
      return isSafeUrl(v) ? { value: v } : { value: null, error: `${f.label} must be a web address` };
    }
    case "gallery":
      return { value: strings(raw).filter(isSafeUrl) };
    case "repeater": {
      const items = Array.isArray(raw) ? raw : [];
      return {
        value: items.map((item, i) => {
          const inner = cleanData(f.fields ?? [], (item ?? {}) as EntryData, options, `${path}.${i}.`);
          Object.assign(errors, inner.errors);
          return inner.data;
        }),
      };
    }
  }
}
