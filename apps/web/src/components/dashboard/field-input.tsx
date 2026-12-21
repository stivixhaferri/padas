"use client";

import {
  emptyValue,
  readText,
  type CmsLocale,
  type EntryData,
  type FieldDef,
  type Localized,
} from "@shop-app/api/cms/fields";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { localeNames } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { MediaPicker } from "./media";
import { RichText } from "./rich-text";

type Props = {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  locale: CmsLocale;
  errors: Record<string, string>;
  /** Where this value lives, such as `colors.0.name`. */
  path: string;
};

const asList = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);

/** The editing control for one field, whatever its type. */
export function FieldInput({ field, value, onChange, locale, errors, path }: Props) {
  const id = useId();
  const error = errors[path];
  const label = (
    <FieldLabel htmlFor={id}>
      {field.label}
      {field.required && <span className="text-destructive">*</span>}
      {field.localized && (
        <Badge variant="outline" className="font-normal text-muted-foreground uppercase">
          {locale}
        </Badge>
      )}
    </FieldLabel>
  );
  const notes = (
    <>
      {field.help && <FieldDescription>{field.help}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </>
  );

  if (field.type === "boolean") {
    return (
      <Field orientation="horizontal" data-invalid={Boolean(error)}>
        <FieldContent>
          {label}
          {notes}
        </FieldContent>
        <Switch id={id} checked={value === true} onCheckedChange={onChange} />
      </Field>
    );
  }
  return (
    <Field data-invalid={Boolean(error)} data-path={path}>
      {label}
      <Control field={field} value={value} onChange={onChange} locale={locale} errors={errors} path={path} id={id} />
      {notes}
    </Field>
  );
}

function Control({ field, value, onChange, locale, errors, path, id }: Props & { id: string }) {
  const invalid = Boolean(errors[path]);
  switch (field.type) {
    case "text":
    case "textarea":
    case "richtext": {
      const map: Localized = typeof value === "string" ? { en: value } : ((value ?? {}) as Localized);
      const text = field.localized ? (map[locale] ?? "") : readText(value);
      const set = (next: string) => onChange(field.localized ? { ...map, [locale]: next } : next);
      const fallback = field.localized && locale !== "en" ? map.en : undefined;
      if (field.type === "richtext") {
        return (
          <>
            <RichText key={locale} id={id} value={text} onChange={set} />
            {fallback && !text && <FieldDescription>Empty, so visitors see the English text.</FieldDescription>}
          </>
        );
      }
      const shared = {
        id,
        value: text,
        placeholder: fallback,
        lang: field.localized ? locale : undefined,
        "aria-invalid": invalid,
      };
      return field.type === "text" ? (
        <Input {...shared} onChange={(e) => set(e.target.value)} />
      ) : (
        <Textarea {...shared} rows={3} onChange={(e) => set(e.target.value)} />
      );
    }
    case "number":
    case "price": {
      const input = {
        id,
        type: "number",
        step: "any",
        value: value === null || value === undefined ? "" : String(value),
        "aria-invalid": invalid,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value === "" ? null : Number(e.target.value)),
      } as const;
      return field.type === "price" ? (
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput {...input} min={0} />
        </InputGroup>
      ) : (
        <Input {...input} />
      );
    }
    case "date":
    case "url":
      return (
        <Input
          id={id}
          type={field.type === "date" ? "date" : "text"}
          placeholder={field.type === "url" ? "https://…" : undefined}
          value={typeof value === "string" ? value : ""}
          aria-invalid={invalid}
          onChange={(e) => onChange(e.target.value || null)}
        />
      );
    case "color": {
      const hex = typeof value === "string" ? value : "";
      return (
        <div className="flex gap-2">
          <input
            type="color"
            aria-label={`${field.label}: pick`}
            value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#000000"}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-10 shrink-0 cursor-pointer rounded-lg border border-input bg-transparent p-1"
          />
          <Input id={id} value={hex} placeholder="#1a1a1a" aria-invalid={invalid} onChange={(e) => onChange(e.target.value || null)} />
        </div>
      );
    }
    case "select":
      return field.multiple ? (
        <Toggles options={(field.options ?? []).map((o) => ({ value: o, label: o }))} value={asList(value)} onChange={onChange} />
      ) : (
        <SingleSelect
          id={id}
          required={field.required}
          options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
          value={typeof value === "string" ? value : null}
          onChange={onChange}
        />
      );
    case "tags":
      return <Tags id={id} value={asList(value)} onChange={onChange} />;
    case "relation":
      return <Relation id={id} field={field} value={value} onChange={onChange} />;
    case "image":
      return <Gallery value={typeof value === "string" && value ? [value] : []} onChange={(v) => onChange(v[0] ?? null)} />;
    case "gallery":
      return <Gallery multiple value={asList(value)} onChange={onChange} />;
    case "repeater":
      return <Repeater field={field} value={value} onChange={onChange} locale={locale} errors={errors} path={path} />;
  }
}

type Option = { value: string; label: string };

function SingleSelect({
  id,
  options,
  value,
  required,
  onChange,
}: {
  id: string;
  options: Option[];
  value: string | null;
  required?: boolean;
  onChange: (v: string | null) => void;
}) {
  return (
    <Select items={options} value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Choose…" />
      </SelectTrigger>
      <SelectContent>
        {!required && (
          <SelectItem value={null}>
            <span className="text-muted-foreground">None</span>
          </SelectItem>
        )}
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Toggles({ options, value, onChange }: { options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  if (!options.length) return <p className="text-sm text-muted-foreground">Nothing to choose from yet.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm has-data-checked:border-primary has-data-checked:bg-muted"
        >
          <Checkbox
            checked={value.includes(o.value)}
            onCheckedChange={(on) => onChange(on ? [...value, o.value] : value.filter((v) => v !== o.value))}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function Relation({ id, field, value, onChange }: { id: string; field: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const entries = useQuery(trpc.cms.entries.list.queryOptions({ type: field.target ?? "" }, { enabled: Boolean(field.target) }));
  const options = (entries.data ?? []).map((e) => ({
    value: e.id,
    label: e.status === "draft" ? `${e.title} (draft)` : e.title,
  }));
  if (entries.isPending) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return field.multiple ? (
    <Toggles options={options} value={asList(value)} onChange={onChange} />
  ) : (
    <SingleSelect
      id={id}
      required={field.required}
      options={options}
      value={typeof value === "string" ? value : null}
      onChange={onChange}
    />
  );
}

function Tags({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const add = () => {
    const next = text.split(",").map((s) => s.trim()).filter((s) => s && !value.includes(s));
    if (next.length) onChange([...value, ...new Set(next)]);
    setText("");
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !text) onChange(value.slice(0, -1));
  };
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-1.5 rounded-lg border border-input px-2 py-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
      {value.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1 pr-1">
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            className="cursor-pointer rounded-full hover:bg-foreground/10"
            onClick={() => onChange(value.filter((t) => t !== tag))}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      <input
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={value.length ? "" : "Type and press Enter"}
        className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function Gallery({ value, onChange, multiple }: { value: string[]; onChange: (v: string[]) => void; multiple?: boolean }) {
  const [open, setOpen] = useState(false);
  const move = (i: number, by: number) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    onChange(next);
  };
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {value.map((url, i) => (
          <div key={url} className="group relative size-28 overflow-hidden rounded-lg border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-black/60 p-1 text-white opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              {i > 0 && (
                <button type="button" aria-label="Move left" className="cursor-pointer p-0.5" onClick={() => move(i, -1)}>
                  <ArrowLeft className="size-4" />
                </button>
              )}
              <button
                type="button"
                aria-label="Remove image"
                className="cursor-pointer p-0.5"
                onClick={() => onChange(value.filter((u) => u !== url))}
              >
                <Trash2 className="size-4" />
              </button>
              {i < value.length - 1 && (
                <button type="button" aria-label="Move right" className="cursor-pointer p-0.5" onClick={() => move(i, 1)}>
                  <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex size-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-xs text-muted-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ImagePlus className="size-5" />
          {value.length && !multiple ? "Replace" : multiple ? "Add images" : "Choose"}
        </button>
      </div>
      <MediaPicker open={open} onOpenChange={setOpen} value={value} multiple={multiple} onChange={onChange} />
    </>
  );
}

function Repeater({ field, value, onChange, locale, errors, path }: Omit<Props, "error">) {
  const items = Array.isArray(value) ? (value as EntryData[]) : [];
  const inner = field.fields ?? [];
  const [open, setOpen] = useState<number | null>(items.length === 1 ? 0 : null);
  const heading = inner.find((f) => f.type === "text");
  const swatch = inner.find((f) => f.type === "color");
  const set = (i: number, item: EntryData) => onChange(items.map((old, n) => (n === i ? item : old)));
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    onChange(next);
    setOpen((o) => (o === i ? i + by : o));
  };
  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const failed = Object.keys(errors).some((k) => k.startsWith(`${path}.${i}.`));
        const expanded = open === i || failed;
        return (
          <div key={i} className={cn("rounded-lg border", failed && "border-destructive")}>
            <div className="flex items-center gap-1 p-1.5">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(open === i ? null : i)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm font-medium"
              >
                <ChevronDown className={cn("size-4 shrink-0 transition-transform", !expanded && "-rotate-90")} />
                {swatch && (
                  <span
                    className="size-4 shrink-0 rounded-full border"
                    style={{ background: String(item[swatch.key] ?? "transparent") }}
                  />
                )}
                <span className="truncate">{(heading && readText(item[heading.key], locale)) || `Item ${i + 1}`}</span>
              </button>
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Move up" disabled={!i} onClick={() => move(i, -1)}>
                <ArrowUp />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Move down"
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Remove item"
                onClick={() => {
                  onChange(items.filter((_, n) => n !== i));
                  setOpen(null);
                }}
              >
                <Trash2 />
              </Button>
            </div>
            {expanded && (
              <div className="space-y-5 border-t p-4">
                {inner.map((f) => (
                  <FieldInput
                    key={f.key}
                    field={f}
                    value={item[f.key]}
                    onChange={(v) => set(i, { ...item, [f.key]: v })}
                    locale={locale}
                    errors={errors}
                    path={`${path}.${i}.${f.key}`}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          onChange([...items, Object.fromEntries(inner.map((f) => [f.key, emptyValue(f)]))]);
          setOpen(items.length);
        }}
      >
        <Plus /> Add item
      </Button>
    </div>
  );
}

export const localeLabel = (l: CmsLocale) => localeNames[l];
