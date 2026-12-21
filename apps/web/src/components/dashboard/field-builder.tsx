"use client";

import {
  canLocalize,
  canShowInStore,
  cmsLocales,
  toKey,
  type FieldDef,
  type FieldType,
} from "@shop-app/api/cms/fields";
import { useMutation } from "@tanstack/react-query";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Calendar,
  CircleDollarSign,
  Hash,
  Image as ImageIcon,
  Images,
  Link2,
  ListChecks,
  ListTree,
  Lock,
  Palette,
  Pencil,
  Pilcrow,
  Plus,
  Tags,
  ToggleLeft,
  Trash2,
  Type,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { useConfirm } from "./confirm";
import { refreshContent, useContentType } from "./data";
import { localeLabel } from "./field-input";
import { DashboardPage } from "./page";
import { TypeDialog } from "./type-dialog";

const kinds: Record<FieldType, { label: string; hint: string; icon: LucideIcon }> = {
  text: { label: "Short text", hint: "Names, titles", icon: Type },
  textarea: { label: "Long text", hint: "A few sentences", icon: AlignLeft },
  richtext: { label: "Formatted text", hint: "Headings, lists, links", icon: Pilcrow },
  number: { label: "Number", hint: "Weight, stock", icon: Hash },
  price: { label: "Price", hint: "An amount in dollars", icon: CircleDollarSign },
  boolean: { label: "Yes / no", hint: "A switch", icon: ToggleLeft },
  select: { label: "Choice", hint: "Pick from your options", icon: ListChecks },
  tags: { label: "Tags", hint: "Free list of words", icon: Tags },
  date: { label: "Date", hint: "A calendar day", icon: Calendar },
  color: { label: "Colour", hint: "A colour swatch", icon: Palette },
  url: { label: "Link", hint: "A web address", icon: Link2 },
  image: { label: "Image", hint: "One photo", icon: ImageIcon },
  gallery: { label: "Gallery", hint: "Several photos", icon: Images },
  relation: { label: "Link to content", hint: "Connect other entries", icon: Waypoints },
  repeater: { label: "Repeating group", hint: "A list with its own fields", icon: ListTree },
};

export function FieldBuilder({ type: slug }: { type: string }) {
  const { type, isPending } = useContentType(slug);
  if (!type) {
    return (
      <DashboardPage title={isPending ? "Loading…" : "Not found"}>{isPending && <Skeleton className="h-96" />}</DashboardPage>
    );
  }
  return <Builder key={type.id} type={type} />;
}

type TypeRow = NonNullable<ReturnType<typeof useContentType>["type"]>;

function Builder({ type }: { type: TypeRow }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [fields, setFields] = useState(type.fields);
  const [saved, setSaved] = useState(type.fields);
  const [settings, setSettings] = useState(false);
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  const save = useMutation(
    trpc.cms.types.saveFields.mutationOptions({
      onSuccess: (_, input) => {
        setSaved(input.fields);
        toast.success("Fields saved");
        void refreshContent();
      },
      onError: (e) => toast.error(readable(e.message)),
    }),
  );
  const remove = useMutation(
    trpc.cms.types.remove.mutationOptions({
      onSuccess: () => {
        toast.success(`${type.name} deleted`);
        router.push("/dashboard/fields" as Route);
        void refreshContent();
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  const submit = async () => {
    const gone = saved.filter((f) => !fields.some((n) => n.key === f.key));
    if (
      gone.length &&
      !(await confirm({
        title: `Remove ${gone.map((f) => `“${f.label}”`).join(", ")}?`,
        text: "The field disappears from the editor and the shop. What was typed into it is kept, and comes back if you add a field with the same key.",
        action: "Remove",
      }))
    ) {
      return;
    }
    save.mutate({ slug: type.slug, fields });
  };

  return (
    <DashboardPage
      title={`${type.name}: fields`}
      description="Decide what can be filled in. Changes show up in the editor as soon as you save."
      parents={[{ label: "Content types & fields", href: "/dashboard/fields" }]}
      actions={
        <>
          {!type.system && (
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={async () => {
                const ok = await confirm({
                  title: `Delete “${type.name}”?`,
                  text: `This also deletes its ${type.entries} ${type.entries === 1 ? "entry" : "entries"} and cannot be undone.`,
                  action: "Delete everything",
                });
                if (ok) remove.mutate({ slug: type.slug });
              }}
            >
              <Trash2 /> Delete type
            </Button>
          )}
          <Button variant="outline" onClick={() => setSettings(true)}>
            <Pencil /> Rename
          </Button>
          <Button disabled={!dirty || save.isPending} onClick={submit}>
            {save.isPending && <Spinner />} Save fields
          </Button>
        </>
      }
    >
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Fields</CardTitle>
          <CardDescription>
            Fields with a lock are used by the shop: you can rename and reorder them, but not remove them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldList fields={fields} onChange={setFields} saved={saved} owner={type.slug} />
        </CardContent>
      </Card>
      <TypeDialog open={settings} onOpenChange={setSettings} type={type} />
    </DashboardPage>
  );
}

/** Zod sends its issues as JSON; show the first one as a sentence. */
function readable(message: string) {
  try {
    const issues: unknown = JSON.parse(message);
    if (Array.isArray(issues) && issues[0]?.message) return String(issues[0].message);
  } catch {
    // Already a plain sentence.
  }
  return message;
}

function FieldList({
  fields,
  onChange,
  saved,
  owner,
  nested,
}: {
  fields: FieldDef[];
  onChange: (fields: FieldDef[]) => void;
  /** Fields as stored: their key and type can no longer change. */
  saved: FieldDef[];
  /** Slug of the content type being edited. */
  owner: string;
  nested?: boolean;
}) {
  const [editing, setEditing] = useState<{ index: number; field: FieldDef } | null>(null);
  const move = (i: number, by: number) => {
    const next = [...fields];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {fields.map((f, i) => {
          const { icon: Icon, label } = kinds[f.type];
          return (
            <li key={f.key} className="flex items-center gap-1 rounded-lg border p-2">
              <button
                type="button"
                onClick={() => setEditing({ index: i, field: f })}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-1 text-left"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                    {f.label}
                    {f.locked && <Lock aria-label="Used by the shop" className="size-3 text-muted-foreground" />}
                    {f.required && <Badge variant="secondary">Required</Badge>}
                    {f.localized && <Badge variant="outline">Translated</Badge>}
                    {f.showInStore && <Badge variant="outline">In shop</Badge>}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {label}
                    {f.fields ? ` with ${f.fields.length} fields` : ""} · {f.key}
                  </span>
                </span>
              </button>
              <Button type="button" size="icon-sm" variant="ghost" aria-label={`Move ${f.label} up`} disabled={!i} onClick={() => move(i, -1)}>
                <ArrowUp />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Move ${f.label} down`}
                disabled={i === fields.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Remove ${f.label}`}
                disabled={f.locked}
                onClick={() => onChange(fields.filter((x) => x !== f))}
              >
                <Trash2 />
              </Button>
            </li>
          );
        })}
      </ul>
      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed"
        onClick={() => setEditing({ index: fields.length, field: { key: "", label: "", type: "text" } })}
      >
        <Plus /> Add a field
      </Button>
      {editing && (
        <FieldDialog
          key={`${editing.index}-${editing.field.key}`}
          field={editing.field}
          isSaved={saved.some((f) => f.key === editing.field.key)}
          taken={fields.filter((_, i) => i !== editing.index).map((f) => f.key)}
          savedInner={saved.find((f) => f.key === editing.field.key)?.fields ?? []}
          owner={owner}
          nested={nested}
          onClose={() => setEditing(null)}
          onSave={(field) => {
            const next = [...fields];
            next[editing.index] = field;
            onChange(next);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  checked?: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
        <FieldDescription>{hint}</FieldDescription>
      </FieldContent>
      <Switch aria-label={label} checked={Boolean(checked)} disabled={disabled} onCheckedChange={onChange} />
    </Field>
  );
}

function FieldDialog({
  field: initial,
  isSaved,
  taken,
  savedInner,
  owner,
  nested,
  onClose,
  onSave,
}: {
  field: FieldDef;
  isSaved: boolean;
  taken: string[];
  savedInner: FieldDef[];
  owner: string;
  nested?: boolean;
  onClose: () => void;
  onSave: (field: FieldDef) => void;
}) {
  const { types } = useContentType(owner);
  const isNew = !initial.key;
  const [f, setF] = useState(initial);
  const [options, setOptions] = useState((initial.options ?? []).join("\n"));
  const [keyEdited, setKeyEdited] = useState(!isNew);
  const [error, setError] = useState("");
  const set = (patch: Partial<FieldDef>) => setF((old) => ({ ...old, ...patch }));
  const key = keyEdited ? f.key : toKey(f.label);
  const inShop = owner === "products" && !nested && !f.locked && canShowInStore(f.type);

  const submit = () => {
    const choices = [...new Set(options.split("\n").map((s) => s.trim()).filter(Boolean))];
    const problem = !f.label.trim()
      ? "Give the field a name"
      : !/^[a-z][a-zA-Z0-9]{0,39}$/.test(key)
        ? "The key needs to start with a lowercase letter and use only letters and numbers"
        : taken.includes(key)
          ? `Another field already uses the key “${key}”`
          : f.type === "select" && !choices.length
            ? "Add at least one option"
            : f.type === "relation" && !f.target
              ? "Choose what this field links to"
              : f.type === "repeater" && !f.fields?.length
                ? "Add at least one field to the group"
                : "";
    if (problem) {
      setError(problem);
      return;
    }
    // Only keep the settings that belong to the chosen type.
    onSave({
      key,
      label: f.label.trim(),
      type: f.type,
      ...(f.help?.trim() && { help: f.help.trim() }),
      ...(f.required && { required: true }),
      ...(f.localized && canLocalize(f.type) && { localized: true }),
      ...(f.type === "select" && { options: choices }),
      ...(f.multiple && (f.type === "select" || f.type === "relation") && { multiple: true }),
      ...(f.type === "relation" && { target: f.target }),
      ...(f.type === "repeater" && { fields: f.fields }),
      ...(f.showInStore && inShop && { showInStore: true, ...(f.storeLabel && { storeLabel: f.storeLabel }) }),
      ...(f.locked && { locked: true }),
    });
  };

  let settings: ReactNode = null;
  if (f.type === "select") {
    settings = (
      <Field>
        <FieldLabel htmlFor="field-options">Options</FieldLabel>
        <Textarea id="field-options" rows={4} value={options} onChange={(e) => setOptions(e.target.value)} placeholder={"Cotton\nWool\nLinen"} />
        <FieldDescription>One per line.</FieldDescription>
      </Field>
    );
  } else if (f.type === "relation") {
    const targets = types.map((t) => ({ value: t.slug, label: t.name }));
    settings = (
      <Field>
        <FieldLabel htmlFor="field-target">Links to</FieldLabel>
        <Select items={targets} value={f.target ?? null} disabled={isSaved} onValueChange={(v) => set({ target: v ?? undefined })}>
          <SelectTrigger id="field-target" className="w-full">
            <SelectValue placeholder="Choose a content type" />
          </SelectTrigger>
          <SelectContent>
            {targets.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    );
  } else if (f.type === "repeater") {
    settings = (
      <Field>
        <FieldLabel>Fields in each item</FieldLabel>
        <FieldList fields={f.fields ?? []} onChange={(fields) => set({ fields })} saved={savedInner} owner={owner} nested />
      </Field>
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Add a field" : `Edit “${initial.label}”`}</DialogTitle>
          <DialogDescription>
            {isSaved ? "The type and key stay fixed, because existing entries use them." : "Pick a type, then give it a name."}
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          {!isSaved && (
            <div role="radiogroup" aria-label="Field type" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(kinds) as FieldType[])
                // One level of nesting is enough to describe anything the shop shows.
                .filter((k) => !(nested && k === "repeater"))
                .map((k) => {
                  const { label, hint, icon: Icon } = kinds[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={f.type === k}
                      onClick={() => set({ type: k })}
                      className={cn(
                        "flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        f.type === k ? "border-primary bg-muted" : "hover:bg-muted/50",
                      )}
                    >
                      <Icon className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <span className="block text-sm leading-tight font-medium">{label}</span>
                        <span className="block text-xs text-muted-foreground">{hint}</span>
                      </span>
                    </button>
                  );
                })}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="field-label">Name</FieldLabel>
              <Input id="field-label" value={f.label} onChange={(e) => set({ label: e.target.value })} placeholder="Material" />
            </Field>
            <Field>
              <FieldLabel htmlFor="field-key">Key</FieldLabel>
              <Input
                id="field-key"
                value={key}
                disabled={isSaved}
                onChange={(e) => {
                  set({ key: e.target.value });
                  setKeyEdited(true);
                }}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="field-help">Help text</FieldLabel>
            <Input id="field-help" value={f.help ?? ""} onChange={(e) => set({ help: e.target.value })} placeholder="Optional hint shown under the field" />
          </Field>
          {settings}
          <Toggle
            label="Required"
            hint="Must be filled in before an entry can be published."
            checked={f.required}
            disabled={f.locked && initial.required}
            onChange={(required) => set({ required })}
          />
          {canLocalize(f.type) && (
            <Toggle
              label="Translate"
              hint="A separate value for English, Spanish, French and German."
              checked={f.localized}
              onChange={(localized) => set({ localized })}
            />
          )}
          {(f.type === "select" || f.type === "relation") && (
            <Toggle
              label="Allow several"
              hint="More than one can be chosen."
              checked={f.multiple}
              // Stored values are a list or a single value; switching would lose them.
              disabled={isSaved}
              onChange={(multiple) => set({ multiple })}
            />
          )}
          {inShop && (
            <Toggle
              label="Show on the product page"
              hint="Customers see it in a list under the product details."
              checked={f.showInStore}
              onChange={(showInStore) => set({ showInStore })}
            />
          )}
          {inShop && f.showInStore && (
            <Field>
              <FieldLabel>Name shown to customers</FieldLabel>
              <div className="grid gap-2 sm:grid-cols-2">
                {cmsLocales.map((l) => (
                  <Input
                    key={l}
                    aria-label={`Name in ${localeLabel(l)}`}
                    placeholder={`${localeLabel(l)}: ${f.storeLabel?.en || f.label || "name"}`}
                    value={f.storeLabel?.[l] ?? ""}
                    onChange={(e) => set({ storeLabel: { ...f.storeLabel, [l]: e.target.value } })}
                  />
                ))}
              </div>
            </Field>
          )}
          {error && <FieldError>{error}</FieldError>}
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={submit}>
            {isNew ? "Add field" : "Done"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
