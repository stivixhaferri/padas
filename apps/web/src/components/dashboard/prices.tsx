"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Percent, Search } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { refreshContent, useContentType } from "./data";
import { firstImage } from "./entry-list";
import { DashboardPage } from "./page";

type Edit = { price: string; compareAt: string };
const actions = {
  sale: "Put on sale (% off)",
  raise: "Raise prices (%)",
  lower: "Lower prices (%)",
  end: "End the sale",
};
type Action = keyof typeof actions;

const text = (v: unknown) => (typeof v === "number" ? String(v) : "");
const round = (n: number) => String(Math.round(n * 100) / 100);

export function PriceEditor() {
  const { type } = useContentType("products");
  const products = useQuery(trpc.cms.entries.list.queryOptions({ type: "products" }));
  const categories = useQuery(trpc.cms.entries.list.queryOptions({ type: "categories" }));
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [action, setAction] = useState<Action>("sale");
  const [percent, setPercent] = useState("20");

  const save = useMutation(
    trpc.cms.prices.save.mutationOptions({
      onSuccess: async () => {
        await refreshContent();
        setEdits({});
        toast.success("Prices are live in the shop");
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  const all = products.data ?? [];
  const current = (id: string): Edit => {
    const data = all.find((p) => p.id === id)?.data;
    return edits[id] ?? { price: text(data?.price), compareAt: text(data?.compareAt) };
  };
  const rows = all.filter(
    (p) => p.title.toLowerCase().includes(query.trim().toLowerCase()) && (category === "all" || p.data.category === category),
  );
  const picked = rows.filter((r) => selected.includes(r.id));
  const changed = all.filter((p) => {
    const e = edits[p.id];
    return e && (e.price !== text(p.data.price) || e.compareAt !== text(p.data.compareAt));
  });
  const invalid = changed.filter((p) => {
    const e = edits[p.id]!;
    return e.price === "" || Number(e.price) < 0 || (e.compareAt !== "" && Number(e.compareAt) < 0);
  });

  const set = (id: string, patch: Partial<Edit>) => setEdits((e) => ({ ...e, [id]: { ...current(id), ...patch } }));
  const apply = () => {
    const pct = Number(percent) / 100;
    if (action !== "end" && !(pct > 0 && pct <= (action === "raise" ? 10 : 0.99))) {
      toast.error("Enter a valid percentage");
      return;
    }
    setEdits((e) => ({
      ...e,
      ...Object.fromEntries(
        picked.map(({ id }): [string, Edit] => {
          const { price, compareAt } = current(id);
          const full = Math.max(Number(price), Number(compareAt));
          if (action === "sale") return [id, { price: round(full * (1 - pct)), compareAt: round(full) }];
          if (action === "end") return [id, { price: round(full), compareAt: "" }];
          const k = action === "raise" ? 1 + pct : 1 - pct;
          return [id, { price: round(Number(price) * k), compareAt: compareAt && round(Number(compareAt) * k) }];
        }),
      ),
    }));
  };

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.title })),
  ];

  return (
    <DashboardPage
      title="Prices"
      description="Edit prices in place, or select products to change many at once. Nothing is live until you save."
      actions={
        <>
          {changed.length > 0 && (
            <Button variant="outline" onClick={() => setEdits({})}>
              Discard
            </Button>
          )}
          <Button
            disabled={!changed.length || invalid.length > 0 || save.isPending}
            onClick={() =>
              save.mutate(
                changed.map((p) => {
                  const e = edits[p.id]!;
                  return { id: p.id, price: Number(e.price), compareAt: e.compareAt === "" ? null : Number(e.compareAt) };
                }),
              )
            }
          >
            {save.isPending && <Spinner />}
            {changed.length ? `Save ${changed.length} ${changed.length === 1 ? "change" : "changes"}` : "Save"}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="max-w-xs">
          <InputGroupInput placeholder="Search products" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <Select items={categoryOptions} value={category} onValueChange={(v) => setCategory(v ?? "all")}>
          <SelectTrigger aria-label="Category" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {picked.length > 0 && (
        <Card size="sm">
          <CardContent className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium">{picked.length} selected</span>
            <Select items={actions} value={action} onValueChange={(v) => v && setAction(v)}>
              <SelectTrigger aria-label="Bulk change" className="w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(actions).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {action !== "end" && (
              <InputGroup className="w-24">
                <InputGroupInput type="number" min={1} aria-label="Percent" value={percent} onChange={(e) => setPercent(e.target.value)} />
                <InputGroupAddon align="inline-end">
                  <Percent />
                </InputGroupAddon>
              </InputGroup>
            )}
            <Button size="sm" variant="secondary" onClick={apply}>
              Apply
            </Button>
          </CardContent>
        </Card>
      )}

      {products.isPending ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader className="bg-muted/60 [&_th]:font-normal [&_th]:text-muted-foreground">
              <TableRow>
                <TableHead className="w-10 pl-4">
                  <Checkbox
                    aria-label="Select all"
                    checked={rows.length > 0 && picked.length === rows.length}
                    indeterminate={picked.length > 0 && picked.length < rows.length}
                    onCheckedChange={(on) => setSelected(on ? rows.map((r) => r.id) : [])}
                  />
                </TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="w-36">Price</TableHead>
                <TableHead className="w-36">Original price</TableHead>
                <TableHead className="w-24">Discount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => {
                const e = current(p.id);
                const isChanged = changed.includes(p);
                const image = type && firstImage(type.fields, p.data);
                const off = Number(e.compareAt) > Number(e.price) ? Math.round((1 - Number(e.price) / Number(e.compareAt)) * 100) : 0;
                return (
                  <TableRow key={p.id} className={cn(isChanged && "bg-amber-500/10 hover:bg-amber-500/15")}>
                    <TableCell className="pl-4">
                      <Checkbox
                        aria-label={`Select ${p.title}`}
                        checked={selected.includes(p.id)}
                        onCheckedChange={(on) => setSelected((s) => (on ? [...s, p.id] : s.filter((id) => id !== p.id)))}
                      />
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/content/products/${p.id}` as Route} className="flex items-center gap-3 font-medium hover:underline">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {image && <img src={image} alt="" loading="lazy" className="h-14 w-11 shrink-0 rounded-lg bg-muted object-cover" />}
                        <span className="max-w-72 truncate">{p.title}</span>
                      </Link>
                    </TableCell>
                    {(["price", "compareAt"] as const).map((key) => (
                      <TableCell key={key}>
                        <InputGroup className="w-32">
                          <InputGroupAddon>
                            <InputGroupText>$</InputGroupText>
                          </InputGroupAddon>
                          <InputGroupInput
                            type="number"
                            min={0}
                            step="any"
                            aria-label={`${key === "price" ? "Price" : "Original price"} of ${p.title}`}
                            aria-invalid={key === "price" && e.price === ""}
                            value={e[key]}
                            onChange={(ev) => set(p.id, { [key]: ev.target.value })}
                          />
                        </InputGroup>
                      </TableCell>
                    ))}
                    <TableCell className="tabular-nums">
                      {off ? <span className="text-destructive">-{off}%</span> : <span className="text-muted-foreground">–</span>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">No products match.</p>}
        </div>
      )}
    </DashboardPage>
  );
}
