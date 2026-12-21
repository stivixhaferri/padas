"use client";

import { useQuery } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

import { useContentType } from "./data";
import { firstImage, StatusBadge, timeAgo } from "./entry-list";
import { DashboardPage } from "./page";
import { useDashboardUser } from "./user";

const LOW_STOCK = 20;
const num = (v: unknown) => (typeof v === "number" ? v : 0);

const rowClass = "-mx-2 flex items-center gap-3 rounded-xl p-2 outline-none transition-colors hover:bg-muted focus-visible:bg-muted";

function SectionHead({ title, note, href, link }: { title: string; note?: string; href?: string; link?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="text-xl font-medium tracking-[-0.02em]">{title}</h2>
      {note && <span className="text-sm text-muted-foreground">{note}</span>}
      {href && (
        <Link href={href as Route} className="text-sm underline-offset-4 hover:underline">
          {link}
        </Link>
      )}
    </div>
  );
}

function Thumb({ src, className }: { src?: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={cn("shrink-0 bg-muted object-cover", className)} />
  ) : (
    <span className={cn("grid shrink-0 place-items-center bg-muted text-muted-foreground", className)}>
      <FileText className="size-4" />
    </span>
  );
}

export function Overview() {
  const user = useDashboardUser();
  const products = useQuery(trpc.cms.entries.list.queryOptions({ type: "products" }));
  const categories = useQuery(trpc.cms.entries.list.queryOptions({ type: "categories" }));
  const posts = useQuery(trpc.cms.entries.list.queryOptions({ type: "posts" }));
  const { types } = useContentType("products");
  const recent = useQuery(trpc.cms.recent.queryOptions());

  if (!products.data || !categories.data || !posts.data) {
    return (
      <DashboardPage title="Overview" hero={<Skeleton className="h-64 rounded-2xl md:h-80" />}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </DashboardPage>
    );
  }

  const live = products.data.filter((p) => p.status === "published");
  const drafts = [...products.data, ...posts.data].filter((e) => e.status === "draft").length;
  const units = live.reduce((n, p) => n + num(p.data.stock), 0);
  const value = live.reduce((n, p) => n + num(p.data.stock) * num(p.data.price), 0);
  const onSale = live.filter((p) => num(p.data.compareAt) > num(p.data.price)).length;
  const low = live.filter((p) => num(p.data.stock) <= LOW_STOCK).sort((a, b) => num(a.data.stock) - num(b.data.stock));
  const stock = categories.data
    .map((c) => ({
      id: c.id,
      name: c.title,
      image: typeof c.data.image === "string" ? c.data.image : undefined,
      units: live.filter((p) => p.data.category === c.id).reduce((n, p) => n + num(p.data.stock), 0),
    }))
    .sort((a, b) => b.units - a.units);
  const most = Math.max(1, ...stock.map((c) => c.units));

  const fieldsOf = (type: string) => types.find((t) => t.slug === type)?.fields ?? [];
  const productImage = (p: (typeof live)[number]) => firstImage(fieldsOf("products"), p.data);
  const imageOf = (type: string, id: string) => {
    const list = { products: products.data, categories: categories.data, posts: posts.data }[type];
    const entry = list?.find((e) => e.id === id);
    return entry && firstImage(fieldsOf(type), entry.data);
  };

  const stats = [
    { label: "Products in the shop", value: String(live.length), note: `${onSale} on sale`, href: "/dashboard/content/products" },
    { label: "Units in stock", value: units.toLocaleString("en"), note: `${low.length} ${low.length === 1 ? "product" : "products"} running low`, href: "/dashboard/content/products" },
    { label: "Stock value", value: formatPrice(value, "en"), note: "At current prices", href: "/dashboard/prices" },
    { label: "Drafts", value: String(drafts), note: "Products and posts not live yet", href: "/dashboard/content/posts" },
  ];

  return (
    <DashboardPage
      title="Overview"
      hero={
        <section className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl bg-ink p-5 text-white md:min-h-80 md:p-8">
          <Image
            src="/store/images/RdZtXOQVg6jVWKomi937lN2LFc.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 80vw, 100vw"
            className="object-cover object-[50%_22%]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl leading-none font-medium tracking-[-0.03em] md:text-6xl">Hello, {user.name.split(" ")[0]}</h1>
              <p className="mt-2 text-white/85">Here is your shop right now.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                className="bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
                nativeButton={false}
                render={<Link href={"/dashboard/content/posts/new" as Route} />}
              >
                <Plus /> New post
              </Button>
              <Button
                className="bg-white text-ink hover:bg-white/85"
                nativeButton={false}
                render={<Link href={"/dashboard/content/products/new" as Route} />}
              >
                <Plus /> New product
              </Button>
            </div>
          </div>
        </section>
      }
    >
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href as Route}
            className="bg-background p-4 outline-none transition-colors hover:bg-muted focus-visible:bg-muted md:p-6"
          >
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-3 text-2xl font-medium tracking-[-0.03em] md:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.note}</p>
          </Link>
        ))}
      </div>

      <section>
        <SectionHead title="In the shop" href="/dashboard/content/products" link="All products" />
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
          {live.slice(0, 6).map((p) => (
            <li key={p.id}>
              <Link href={`/dashboard/content/products/${p.id}` as Route} className="group block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className="relative block aspect-3/4 overflow-hidden rounded-xl bg-muted">
                  <Thumb src={productImage(p)} className="size-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                </span>
                <span className="mt-2.5 block truncate text-sm font-medium">{p.title}</span>
                <span className="flex justify-between gap-2 text-sm text-muted-foreground">
                  <span>{formatPrice(num(p.data.price), "en")}</span>
                  <span>{num(p.data.stock)} left</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-2 xl:gap-12">
        <div className="space-y-8">
          <section>
            <SectionHead title="Stock by category" note="Units" />
            <ul className="space-y-1">
              {stock.map((c) => (
                <li key={c.id}>
                  <Link href={`/dashboard/content/categories/${c.id}` as Route} className={rowClass}>
                    <Thumb src={c.image} className="size-10 rounded-full" />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between text-sm">
                        <span className="font-medium">{c.name}</span>
                        <span>{c.units}</span>
                      </span>
                      <span className="mt-1.5 block h-1.5">
                        <span className="block h-full rounded-r-sm bg-primary" style={{ width: `${(c.units / most) * 100}%` }} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {low.length > 0 && (
            <section>
              <SectionHead title="Running low" note={`${LOW_STOCK} units or fewer`} />
              <ul className="space-y-1">
                {low.map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/content/products/${p.id}` as Route} className={rowClass}>
                      <Thumb src={productImage(p)} className="h-14 w-11 rounded-lg" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.title}</span>
                      <span className="text-sm text-destructive">{num(p.data.stock)} left</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <section>
          <SectionHead title="Recently edited" />
          <ul className="space-y-1">
            {(recent.data ?? []).slice(0, 6).map((r) => (
              <li key={r.id}>
                <Link href={`/dashboard/content/${r.type}/${r.id}` as Route} className={rowClass}>
                  <Thumb src={imageOf(r.type, r.id)} className="h-14 w-11 rounded-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{r.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {r.typeName}, {timeAgo(r.updatedAt)}
                      {r.by && ` by ${r.by}`}
                    </span>
                  </span>
                  <StatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardPage>
  );
}
