"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, ImageOff, Search, Trash2, Upload } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { queryClient, trpc } from "@/utils/trpc";

import { useConfirm } from "./confirm";

type MediaItem = { id: string; url: string; name: string; alt: string; width: number | null; height: number | null; size: number };

const refresh = () => queryClient.invalidateQueries({ queryKey: trpc.cms.media.list.queryKey() });

async function upload(file: File): Promise<MediaItem> {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/cms/upload", { method: "POST", body });
  const result = await response.json().catch(() => ({ error: "The upload failed" }));
  if (!response.ok) throw new Error(`${file.name}: ${result.error}`);
  return result;
}

/** Uploads files one after another and reports each failure. */
function useUpload(onDone?: (items: MediaItem[]) => void) {
  const [busy, setBusy] = useState(false);
  const start = async (files: Iterable<File>) => {
    setBusy(true);
    const done: MediaItem[] = [];
    for (const file of files) {
      try {
        done.push(await upload(file));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "The upload failed");
      }
    }
    setBusy(false);
    await refresh();
    if (done.length) {
      toast.success(done.length === 1 ? "Image uploaded" : `${done.length} images uploaded`);
      onDone?.(done);
    }
  };
  return { busy, start };
}

function UploadButton({ busy, onFiles }: { busy: boolean; onFiles: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <Button type="button" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Spinner /> : <Upload />} Upload
      </Button>
    </>
  );
}

function MediaGrid({
  selected,
  onPick,
  onUploaded,
  className,
}: {
  selected?: string[];
  onPick: (item: MediaItem) => void;
  onUploaded?: (items: MediaItem[]) => void;
  className?: string;
}) {
  const media = useQuery(trpc.cms.media.list.queryOptions());
  const { busy, start } = useUpload(onUploaded);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const q = query.trim().toLowerCase();
  const items = (media.data ?? []).filter((m) => `${m.name} ${m.alt} ${m.url}`.toLowerCase().includes(q));

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) void start([...e.dataTransfer.files]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={cn("flex min-h-0 flex-col gap-4 rounded-lg", dragging && "ring-2 ring-ring ring-offset-4 ring-offset-background")}
    >
      <div className="flex gap-2">
        <InputGroup className="max-w-sm">
          <InputGroupInput placeholder="Search images" aria-label="Search images" value={query} onChange={(e) => setQuery(e.target.value)} />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <UploadButton busy={busy} onFiles={start} />
      </div>
      {media.isPending ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      ) : items.length ? (
        <ul className={cn("grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3 p-1", className)}>
          {items.map((m) => {
            const active = selected?.includes(m.url);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={selected ? active : undefined}
                  onClick={() => onPick(m)}
                  className={cn(
                    "group relative block w-full cursor-pointer overflow-hidden rounded-lg border bg-muted text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active && "ring-2 ring-primary",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.alt} loading="lazy" className="aspect-square w-full object-cover transition-transform group-hover:scale-105" />
                  <span className="block truncate bg-card px-2 py-1.5 text-xs">{m.name}</span>
                  {active && (
                    <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImageOff />
            </EmptyMedia>
            <EmptyTitle>{q ? "No images match" : "No images yet"}</EmptyTitle>
            <EmptyDescription>Drop files here or use the Upload button.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}

/** Dialog for choosing one or several images. Calls `onChange` with their URLs, in the order picked. */
export function MediaPicker({
  open,
  onOpenChange,
  value,
  multiple,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string[];
  multiple?: boolean;
  onChange: (urls: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>(value);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPicked(value);
  }
  const finish = (urls: string[]) => {
    onChange(urls);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85svh] flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{multiple ? "Choose images" : "Choose an image"}</DialogTitle>
          <DialogDescription>Pick from the library, or drop new files here.</DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <MediaGrid
            selected={picked}
            onPick={(m) => {
              if (!multiple) finish([m.url]);
              else setPicked((p) => (p.includes(m.url) ? p.filter((u) => u !== m.url) : [...p, m.url]));
            }}
            onUploaded={(items) => {
              const urls = items.map((i) => i.url);
              if (multiple) setPicked((p) => [...p, ...urls]);
              else finish(urls.slice(0, 1));
            }}
          />
        </div>
        {multiple && (
          <DialogFooter>
            <Button type="button" onClick={() => finish(picked)}>
              Use {picked.length} {picked.length === 1 ? "image" : "images"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function MediaLibrary() {
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const confirm = useConfirm();
  const save = useMutation(
    trpc.cms.media.update.mutationOptions({
      onSuccess: () => {
        toast.success("Image saved");
        setEditing(null);
        void refresh();
      },
      onError: (e) => toast.error(e.message),
    }),
  );
  const remove = useMutation(
    trpc.cms.media.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Image deleted");
        setEditing(null);
        void refresh();
      },
      onError: (e) => toast.error(e.message),
    }),
  );
  return (
    <>
      <MediaGrid onPick={setEditing} />
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Image details</DialogTitle>
            <DialogDescription>
              {editing?.width ? `${editing.width} × ${editing.height} px, ` : ""}
              {Math.max(1, Math.round((editing?.size ?? 0) / 1024))} KB
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form
              key={editing.id}
              className="grid gap-5 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                save.mutate({ id: editing.id, name: String(form.get("name")), alt: String(form.get("alt")) });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={editing.url} alt={editing.alt} className="max-h-80 w-full rounded-lg bg-muted object-contain" />
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="media-name">Name</FieldLabel>
                  <Input id="media-name" name="name" defaultValue={editing.name} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="media-alt">Note</FieldLabel>
                  <Input id="media-alt" name="alt" defaultValue={editing.alt} />
                  <FieldDescription>Helps you find the image in the library.</FieldDescription>
                </Field>
                <div className="flex justify-between gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={remove.isPending}
                    onClick={async () => {
                      if (await confirm({ title: "Delete this image?", text: "This cannot be undone.", action: "Delete" })) {
                        remove.mutate({ id: editing.id });
                      }
                    }}
                  >
                    <Trash2 /> Delete
                  </Button>
                  <Button type="submit" disabled={save.isPending}>
                    Save
                  </Button>
                </div>
              </FieldGroup>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
