"use client";

import { readText, type FieldDef } from "@shop-app/api/cms/fields";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Copy, Ellipsis, Eye, FilePlus, Pencil, Plus, Search, Settings2, Trash2, Undo2, Send } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { useConfirm } from "./confirm";
import { refreshContent, useContentType } from "./data";
import { DashboardPage } from "./page";
import { useDashboardUser } from "./user";

export const StatusBadge = ({ status }: { status: "draft" | "published" }) => (
  <Badge variant="outline" className="gap-1.5 font-normal">
    <span className={cn("size-1.5 rounded-full", status === "published" ? "bg-emerald-500" : "bg-amber-500")} />
    {status === "published" ? "Published" : "Draft"}
  </Badge>
);

/** Where an entry lives on the storefront, if it has a page of its own. */
export function storePath(type: string, slug: string) {
  const base = { products: "/product/", categories: "/shop/category/", collections: "/shop/collection/", posts: "/journal/", pages: "/" }[type];
  return base ? `${base}${slug}` : null;
}

export const timeAgo = (date: Date | string) => {
  const minutes = Math.round((new Date(date).getTime() - Date.now()) / 60_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (minutes > -60) return rtf.format(minutes, "minute");
  if (minutes > -1440) return rtf.format(Math.round(minutes / 60), "hour");
  return rtf.format(Math.round(minutes / 1440), "day");
};

/** The first image anywhere in the entry, including inside repeaters. */
export function firstImage(fields: FieldDef[], data: Record<string, unknown>): string | undefined {
  for (const f of fields) {
    const v = data[f.key];
    if (f.type === "image" && typeof v === "string") return v;
    if (f.type === "gallery" && Array.isArray(v) && v[0]) return v[0];
    if (f.type === "repeater" && Array.isArray(v)) {
      for (const item of v) {
        const found = firstImage(f.fields ?? [], item);
        if (found) return found;
      }
    }
  }
}

/** Up to three simple fields shown as extra columns. */
const columnsOf = (fields: FieldDef[]) => {
  const title = fields.find((f) => f.type === "text");
  return fields
    .filter((f) => f !== title && ["price", "number", "select", "date", "boolean", "tags"].includes(f.type))
    .slice(0, 3);
};

function cell(f: FieldDef, value: unknown) {
  if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">–</span>;
  if (f.type === "price") return formatPrice(Number(value), "en");
  if (f.type === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  return readText(value) || String(value);
}

export function EntryList({ type: slug }: { type: string }) {
  const user = useDashboardUser();
  const router = useRouter();
  const confirm = useConfirm();
  const { type, isPending: typePending } = useContentType(slug);
  const entries = useQuery(trpc.cms.entries.list.queryOptions({ type: slug }));
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);

  const options = (message: string) => ({
    onSuccess: () => {
      toast.success(message);
      setSelected([]);
      void refreshContent();
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
  const setStatusOf = useMutation(trpc.cms.entries.setStatus.mutationOptions(options("Status updated")));
  const remove = useMutation(trpc.cms.entries.remove.mutationOptions(options("Deleted")));
  const duplicate = useMutation(
    trpc.cms.entries.duplicate.mutationOptions({
      onSuccess: ({ id }) => {
        void refreshContent();
        router.push(`/dashboard/content/${slug}/${id}` as Route);
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  if (!type) {
    return (
      <DashboardPage title={typePending ? "Loading…" : "Not found"}>
        {typePending ? <Skeleton className="h-96" /> : <p>This content type does not exist.</p>}
      </DashboardPage>
    );
  }

  const q = query.trim().toLowerCase();
  const all = entries.data ?? [];
  const rows = all.filter(
    (e) => (status === "all" || e.status === status) && `${e.title} ${e.slug}`.toLowerCase().includes(q),
  );
  const columns = columnsOf(type.fields);
  const picked = rows.filter((r) => selected.includes(r.id)).map((r) => r.id);
  const newHref = `/dashboard/content/${slug}/new` as Route;
  const askDelete = async (ids: string[]) => {
    const what = ids.length === 1 ? `“${all.find((e) => e.id === ids[0])?.title}”` : `${ids.length} entries`;
    if (await confirm({ title: `Delete ${what}?`, text: "This removes it from the shop and cannot be undone.", action: "Delete" })) {
      remove.mutate({ ids });
    }
  };

  return (
    <DashboardPage
      title={type.name}
      description={type.description}
      actions={
        <>
          {user.role === "admin" && (
            <Button variant="outline" nativeButton={false} render={<Link href={`/dashboard/fields/${slug}` as Route} />}>
              <Settings2 /> Edit fields
            </Button>
          )}
          <Button nativeButton={false} render={<Link href={newHref} />}>
            <Plus /> New {type.singular.toLowerCase()}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="max-w-xs">
          <InputGroupInput placeholder="Search" aria-label={`Search ${type.name}`} value={query} onChange={(e) => setQuery(e.target.value)} />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <Tabs value={status} onValueChange={setStatus}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="published">Published</TabsTrigger>
            <TabsTrigger value="draft">Drafts</TabsTrigger>
          </TabsList>
        </Tabs>
        {picked.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">{picked.length} selected</span>
            <Button size="sm" variant="outline" onClick={() => setStatusOf.mutate({ type: slug, ids: picked, status: "published" })}>
              Publish
            </Button>
            <Button size="sm" variant="outline" onClick={() => setStatusOf.mutate({ type: slug, ids: picked, status: "draft" })}>
              Unpublish
            </Button>
            <Button size="sm" variant="destructive" onClick={() => askDelete(picked)}>
              Delete
            </Button>
          </div>
        )}
      </div>

      {entries.isPending ? (
        <Skeleton className="h-96" />
      ) : rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FilePlus />
            </EmptyMedia>
            <EmptyTitle>{all.length ? "Nothing matches" : `No ${type.name.toLowerCase()} yet`}</EmptyTitle>
            <EmptyDescription>
              {all.length ? "Try another search or filter." : `Create the first ${type.singular.toLowerCase()} to get started.`}
            </EmptyDescription>
          </EmptyHeader>
          {!all.length && (
            <EmptyContent>
              <Button nativeButton={false} render={<Link href={newHref} />}>
                <Plus /> New {type.singular.toLowerCase()}
              </Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader className="bg-muted/60 [&_th]:font-normal [&_th]:text-muted-foreground">
              <TableRow>
                <TableHead className="w-10 pl-4">
                  <Checkbox
                    aria-label="Select all"
                    checked={picked.length === rows.length}
                    indeterminate={picked.length > 0 && picked.length < rows.length}
                    onCheckedChange={(on) => setSelected(on ? rows.map((r) => r.id) : [])}
                  />
                </TableHead>
                <TableHead>{type.singular}</TableHead>
                <TableHead>Status</TableHead>
                {columns.map((c) => (
                  <TableHead key={c.key} className="max-lg:hidden">
                    {c.label}
                  </TableHead>
                ))}
                <TableHead className="max-md:hidden">Updated</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const href = `/dashboard/content/${slug}/${r.id}` as Route;
                const image = firstImage(type.fields, r.data);
                const live = r.status === "published" ? storePath(slug, r.slug) : null;
                return (
                  <TableRow key={r.id} data-state={selected.includes(r.id) ? "selected" : undefined}>
                    <TableCell className="pl-4">
                      <Checkbox
                        aria-label={`Select ${r.title}`}
                        checked={selected.includes(r.id)}
                        onCheckedChange={(on) => setSelected((s) => (on ? [...s, r.id] : s.filter((id) => id !== r.id)))}
                      />
                    </TableCell>
                    <TableCell>
                      <Link href={href} className="flex items-center gap-3 font-medium hover:underline">
                        {image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={image} alt="" loading="lazy" className="h-14 w-11 shrink-0 rounded-lg bg-muted object-cover" />
                        )}
                        <span className="min-w-0">
                          <span className="block max-w-72 truncate">{r.title}</span>
                          <span className="block max-w-72 truncate text-xs font-normal text-muted-foreground">{r.slug}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    {columns.map((c) => (
                      <TableCell key={c.key} className="max-w-48 truncate tabular-nums max-lg:hidden">
                        {cell(c, r.data[c.key])}
                      </TableCell>
                    ))}
                    <TableCell className="text-muted-foreground max-md:hidden">{timeAgo(r.updatedAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${r.title}`} />}>
                          <Ellipsis />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-44">
                          <DropdownMenuItem render={<Link href={href} />}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          {live && (
                            <DropdownMenuItem render={<a href={live} target="_blank" rel="noreferrer" />}>
                              <Eye /> View in shop
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => duplicate.mutate({ id: r.id })}>
                            <Copy /> Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              setStatusOf.mutate({ type: slug, ids: [r.id], status: r.status === "published" ? "draft" : "published" })
                            }
                          >
                            {r.status === "published" ? <Undo2 /> : <Send />}
                            {r.status === "published" ? "Unpublish" : "Publish"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => askDelete([r.id])}>
                            <Trash2 /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardPage>
  );
}
