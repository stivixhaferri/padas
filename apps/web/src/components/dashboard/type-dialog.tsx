"use client";

import { toSlug } from "@shop-app/api/cms/fields";
import { useMutation } from "@tanstack/react-query";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { refreshContent } from "./data";
import { typeIcons } from "./type-icon";

type Meta = { slug: string; name: string; singular: string; description: string; icon: string };

/** Creates a content type, or renames one when `type` is given. */
export function TypeDialog({ open, onOpenChange, type }: { open: boolean; onOpenChange: (open: boolean) => void; type?: Meta }) {
  const router = useRouter();
  const [icon, setIcon] = useState(type?.icon ?? "file");
  const options = { onError: (e: { message: string }) => toast.error(e.message) };
  const create = useMutation(trpc.cms.types.create.mutationOptions(options));
  const update = useMutation(trpc.cms.types.update.mutationOptions(options));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (k: string) => String(form.get(k) ?? "").trim();
    const values = { name: text("name"), singular: text("singular"), description: text("description"), icon };
    const slug = type?.slug ?? toSlug(values.name);
    if (!slug) {
      toast.error("The name needs at least one letter or number");
      return;
    }
    if (type) await update.mutateAsync({ ...values, slug });
    else await create.mutateAsync({ ...values, slug });
    await refreshContent();
    onOpenChange(false);
    toast.success(type ? "Saved" : `${values.name} created. Now add its fields`);
    if (!type) router.push(`/dashboard/fields/${slug}` as Route);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{type ? `Rename ${type.name}` : "New content type"}</DialogTitle>
          <DialogDescription>
            {type ? "Only changes how it is called in the dashboard." : "For example Stores, Lookbooks or Questions."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => submit(e).catch(() => {})}>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="type-name">Name (plural)</FieldLabel>
                <Input id="type-name" name="name" defaultValue={type?.name} placeholder="Stores" required maxLength={60} />
              </Field>
              <Field>
                <FieldLabel htmlFor="type-singular">Name of one</FieldLabel>
                <Input id="type-singular" name="singular" defaultValue={type?.singular} placeholder="Store" required maxLength={60} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="type-description">Description</FieldLabel>
              <Input id="type-description" name="description" defaultValue={type?.description} maxLength={300} />
            </Field>
            <Field>
              <FieldLabel>Icon</FieldLabel>
              <div role="radiogroup" aria-label="Icon" className="flex flex-wrap gap-1">
                {Object.entries(typeIcons).map(([name, Icon]) => (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={icon === name}
                    aria-label={name}
                    onClick={() => setIcon(name)}
                    className={cn(
                      "grid size-8 cursor-pointer place-items-center rounded-md border border-transparent outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                      icon === name && "border-primary bg-muted",
                    )}
                  >
                    <Icon className="size-4" />
                  </button>
                ))}
              </div>
            </Field>
            <DialogFooter>
              <Button type="submit" disabled={create.isPending || update.isPending}>
                {type ? "Save" : "Create"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
