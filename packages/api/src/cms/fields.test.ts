import { describe, expect, it } from "vitest";

import { checkFieldChange, cleanData, entryTitle, fieldDefs, isSafeUrl, readText, toKey, toSlug, type FieldDef } from "./fields";
import { sanitizeHtml } from "./html";
import { systemTypes } from "./system-types";

const clean = (fields: FieldDef[], data: Record<string, unknown>, publish = true) =>
  cleanData(fields, data, { publish, sanitizeHtml });
const f = (def: Partial<FieldDef> & Pick<FieldDef, "type">): FieldDef => ({ key: "x", label: "X", ...def });

describe("definitions", () => {
  it("accepts the built-in types, and their links point at each other", () => {
    const slugs = systemTypes.map((t) => t.slug);
    for (const t of systemTypes) {
      expect(fieldDefs.safeParse(t.fields).success).toBe(true);
      for (const field of t.fields) if (field.type === "relation") expect(slugs).toContain(field.target);
    }
  });

  it("rejects incomplete or clashing fields", () => {
    const bad = (fields: FieldDef[]) => expect(fieldDefs.safeParse(fields).success).toBe(false);
    bad([f({ type: "select" })]);
    bad([f({ type: "relation" })]);
    bad([f({ type: "repeater" })]);
    bad([f({ type: "number", localized: true })]);
    bad([f({ type: "text", key: "__proto__" })]);
    bad([f({ type: "text" }), f({ type: "number" })]);
  });

  it("protects locked fields and fixed types", () => {
    const locked = f({ type: "text", required: true, locked: true });
    expect(checkFieldChange([locked], [])).toMatch(/cannot be removed/);
    expect(checkFieldChange([locked], [{ ...locked, label: "Renamed" }])).toBeNull();
    expect(checkFieldChange([locked], [{ ...locked, required: false }])).not.toBeNull();
    expect(checkFieldChange([locked], [{ ...locked, locked: undefined }])).not.toBeNull();
    expect(checkFieldChange([f({ type: "text" })], [f({ type: "number" })])).toMatch(/type/);
    expect(checkFieldChange([], [locked])).not.toBeNull();
    const group = (fields: FieldDef[]) => f({ key: "g", type: "repeater", locked: true, fields });
    expect(checkFieldChange([group([locked])], [group([f({ key: "y", type: "text" })])])).toMatch(/cannot be removed/);
  });
});

describe("values", () => {
  it("only enforces required fields when publishing, in English", () => {
    const fields = [f({ type: "text", required: true, localized: true })];
    expect(clean(fields, { x: { es: "Hola" } }).errors.x).toMatch(/required/);
    expect(clean(fields, { x: { es: "Hola" } }, false).errors).toEqual({});
    expect(clean(fields, { x: { en: " Hi ", es: "Hola", xx: "?" } }).data.x).toEqual({ en: "Hi", es: "Hola" });
  });

  it("keeps text when translation is switched on or off", () => {
    expect(clean([f({ type: "text", localized: true })], { x: "Hi" }).data.x).toEqual({ en: "Hi" });
    expect(clean([f({ type: "text" })], { x: { en: "Hi", es: "Hola" } }).data.x).toBe("Hi");
  });

  it("cleans each type and drops unknown keys", () => {
    const one = (def: Partial<FieldDef> & Pick<FieldDef, "type">, x: unknown) => clean([f(def)], { x, other: 1 }, false);
    expect(one({ type: "price" }, 10.005).data).toEqual({ x: 10.01 });
    expect(one({ type: "price" }, -1).errors.x).toBeDefined();
    expect(one({ type: "number" }, "abc").errors.x).toBeDefined();
    expect(one({ type: "number" }, 0).data.x).toBe(0);
    expect(one({ type: "color" }, "#ABCDEF").data.x).toBe("#abcdef");
    expect(one({ type: "color" }, "red;}").errors.x).toBeDefined();
    expect(one({ type: "date" }, "2026-13-40").errors.x).toBeDefined();
    expect(one({ type: "tags" }, ["S", " S ", "", 3, "M"]).data.x).toEqual(["S", "M"]);
    expect(one({ type: "select", options: ["a"] }, "b").data.x).toBeNull();
    expect(one({ type: "relation", target: "t" }, "not-an-id").data.x).toBeNull();
    expect(one({ type: "image" }, "javascript:alert(1)").errors.x).toBeDefined();
    expect(one({ type: "gallery" }, ["/store/a.webp", "javascript:x"]).data.x).toEqual(["/store/a.webp"]);
  });

  it("reports errors inside repeating groups by path", () => {
    const fields = [f({ key: "colors", type: "repeater", fields: [f({ key: "hex", type: "color", required: true })] })];
    expect(clean(fields, { colors: [{ hex: "#000000" }, {}] }).errors).toHaveProperty(["colors.1.hex"]);
  });

  it("strips scripts from formatted text and treats empty markup as empty", () => {
    const fields = [f({ type: "richtext", required: true })];
    const html = '<h2 onclick="x()">Hi</h2><script>alert(1)</script><a href="javascript:x">a</a><img src=x onerror=y>';
    expect(clean(fields, { x: html }).data.x).toBe("<h2>Hi</h2><a>a</a>");
    expect(clean(fields, { x: "<p></p><p>&nbsp;</p>" }).errors.x).toBeDefined();
  });
});

describe("helpers", () => {
  it("builds keys, addresses and titles", () => {
    expect(toKey("Care Instructions (EU)")).toBe("careInstructionsEu");
    expect(toKey("2nd Élan")).toBe("ndElan");
    expect(toSlug(" Summer Édition: 50% ")).toBe("summer-edition-50");
    expect(readText({ en: "Hi", es: "" }, "es")).toBe("Hi");
    expect(entryTitle([f({ type: "text" })], { x: { en: "Hi" } }, "slug")).toBe("Hi");
    expect(entryTitle([], {}, "slug")).toBe("slug");
  });
  it("only allows safe links", () => {
    for (const ok of ["https://a.b", "/about", "mailto:a@b.c"]) expect(isSafeUrl(ok)).toBe(true);
    for (const bad of ["javascript:x", "//evil.com", "data:text/html,x"]) expect(isSafeUrl(bad)).toBe(false);
  });
});
