"use client";

import {
  cmsLocales,
  emptyValue,
  entryTitle,
  toSlug,
  type CmsLocale,
  type EntryData,
  type FieldDef,
  type Localized,
} from "@shop-app/api/cms/fields";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ExternalLink, Save, Send } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/utils/trpc";

import { refreshContent, useContentType } from "./data";
import { StatusBadge, storePath, timeAgo } from "./entry-list";
import { FieldInput, localeLabel } from "./field-input";
import { DashboardPage } from "./page";

type Status = "draft" | "published";
type Loaded = { id: string; slug: string; status: Status; position: number; data: EntryData; updatedAt: Date | string };

export function EntryEditor({ type: slug, id }: { type: string; id: string }) {
  const { type, isPending } = useContentType(slug);
  const isNew = id === "new";
  const entry = useQuery(trpc.cms.entries.get.queryOptions({ id }, { enabled: !isNew, staleTime: 0, gcTime: 0 }));
  if (isPending || (!isNew && entry.isPending)) {
    return (
      <DashboardPage title="Loading…">
        <Skeleton className="h-96" />
      </DashboardPage>
    );
  }
  if (!type || (!isNew && !entry.data)) {
    return (
      <DashboardPage title="Not found">
        <p>This entry does not exist, or was deleted.</p>
      </DashboardPage>
    );
  }
  return <EntryForm key={id} type={type} entry={entry.data ?? undefined} />;
}

/** Languages in which some translatable field is still empty. */
function untranslated(fields: FieldDef[], data: EntryData): Set<CmsLocale> {
  const missing = new Set<CmsLocale>();
  const walk = (list: FieldDef[], values: EntryData) => {
    for (const f of list) {
      const v = values[f.key];
      if (f.localized) {
        const map: Localized = typeof v === "string" ? { en: v } : ((v ?? {}) as Localized);
        if (map.en) for (const l of cmsLocales) if (!map[l]) missing.add(l);
      } else if (f.type === "repeater" && Array.isArray(v)) v.forEach((item) => walk(f.fields ?? [], item));
    }
  };
  walk(fields, data);
  return missing;
}

function EntryForm({
  type,
  entry,
}: {
  type: { slug: string; name: string; singular: string; fields: FieldDef[] };
  entry?: Loaded;
}) {
  const router = useRouter();
  const [data, setData] = useState<EntryData>(() => ({
    ...Object.fromEntries(type.fields.map((f) => [f.key, emptyValue(f)])),
    ...entry?.data,
  }));
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(entry));
  const [position, setPosition] = useState(entry ? String(entry.position) : "");
  const [locale, setLocale] = useState<CmsLocale>("en");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  const save = useMutation(trpc.cms.entries.save.mutationOptions({ onError: (e) => toast.error(e.message) }));

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const title = entryTitle(type.fields, data, "") || (entry ? entry.slug : `New ${type.singular.toLowerCase()}`);
  const shownSlug = slugEdited ? slug : toSlug(entryTitle(type.fields, data, ""));
  const hasLocalized = JSON.stringify(type.fields).includes('"localized":true');
  const missing = untranslated(type.fields, data);
  const status = entry?.status ?? "draft";
  const live = entry && status === "published" ? storePath(type.slug, entry.slug) : null;

  const submit = async (next: Status) => {
    const result = await save.mutateAsync({
      type: type.slug,
      id: entry?.id,
      slug: shownSlug,
      status: next,
      data,
      ...(position !== "" && { position: Number(position) }),
    });
    if (!result.ok) {
      setErrors(result.errors);
      // Required text is checked in English, so show that language.
      setLocale("en");
      toast.error(Object.values(result.errors)[0]);
      return;
    }
    setErrors({});
    setDirty(false);
    toast.success(next === "published" ? "Saved and live in the shop" : "Draft saved");
    await refreshContent();
    if (entry) setSlug(result.slug);
    else router.replace(`/dashboard/content/${type.slug}/${result.id}` as Route);
  };

  return (
    <DashboardPage
      title={title}
      parents={[{ label: type.name, href: `/dashboard/content/${type.slug}` }]}
      actions={
        <>
          {live && (
            <Button variant="outline" nativeButton={false} render={<a href={live} target="_blank" rel="noreferrer" />}>
              <ExternalLink /> View
            </Button>
          )}
          <Button variant="outline" disabled={save.isPending} onClick={() => submit("draft").catch(() => {})}>
            <Save /> {status === "published" ? "Unpublish" : "Save draft"}
          </Button>
          <Button disabled={save.isPending} onClick={() => submit("published").catch(() => {})}>
            {save.isPending ? <Spinner /> : <Send />} {status === "published" ? "Save changes" : "Publish"}
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card>
          <CardContent className="space-y-6">
            {hasLocalized && (
              <Tabs value={locale} onValueChange={(v) => setLocale(v as CmsLocale)}>
                <TabsList aria-label="Language">
                  {cmsLocales.map((l) => (
                    <TabsTrigger key={l} value={l}>
                      {localeLabel(l)}
                      {missing.has(l) && <span title="Some text is not translated" className="size-1.5 rounded-full bg-amber-500" />}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
            <FieldGroup>
              {type.fields.map((f) => (
                <FieldInput
                  key={f.key}
                  field={f}
                  value={data[f.key]}
                  onChange={(v) => {
                    setData((d) => ({ ...d, [f.key]: v }));
                    setDirty(true);
                  }}
                  locale={locale}
                  errors={errors}
                  path={f.key}
                />
              ))}
            </FieldGroup>
          </CardContent>
        </Card>
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Settings <StatusBadge status={status} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={Boolean(errors.slug)}>
                <FieldLabel htmlFor="entry-slug">Address</FieldLabel>
                <Input
                  id="entry-slug"
                  value={shownSlug}
                  placeholder="filled-in-from-the-title"
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setSlugEdited(true);
                    setDirty(true);
                  }}
                  onBlur={() => slugEdited && setSlug(toSlug(slug))}
                />
                <FieldDescription>
                  {storePath(type.slug, shownSlug || "…") ?? "Identifies this entry; it has no page of its own."}
                </FieldDescription>
                {errors.slug && <FieldError>{errors.slug}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="entry-position">Order</FieldLabel>
                <Input
                  id="entry-position"
                  type="number"
                  min={0}
                  value={position}
                  placeholder="Last"
                  onChange={(e) => {
                    setPosition(e.target.value);
                    setDirty(true);
                  }}
                />
                <FieldDescription>Lower numbers come first in lists.</FieldDescription>
              </Field>
              {entry && (
                <p className="text-sm text-muted-foreground">
                  {dirty ? "You have unsaved changes." : `Last saved ${timeAgo(entry.updatedAt)}.`}
                </p>
              )}
            </FieldGroup>
          </CardContent>
        </Card>
      </div>
    </DashboardPage>
  );
}
