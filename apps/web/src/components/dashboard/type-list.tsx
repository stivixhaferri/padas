"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/utils/trpc";

import { DashboardPage } from "./page";
import { TypeDialog } from "./type-dialog";
import { TypeIcon } from "./type-icon";

export function TypeList() {
  const types = useQuery(trpc.cms.types.list.queryOptions());
  const [open, setOpen] = useState(false);
  return (
    <DashboardPage
      title="Content types & fields"
      description="Add your own fields to products, posts and everything else, or create new kinds of content."
      actions={
        <Button onClick={() => setOpen(true)}>
          <Plus /> New content type
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {types.data
          ? types.data.map((t) => (
              <Link key={t.id} href={`/dashboard/fields/${t.slug}` as Route} className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <Card className="h-full transition-shadow group-hover:ring-foreground/30">
                  <CardHeader>
                    <span className="mb-6 grid size-11 place-items-center rounded-full bg-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <TypeIcon name={t.icon} className="size-4" />
                    </span>
                    <CardTitle className="flex items-center gap-2 text-lg tracking-tight">
                      {t.name}
                      {!t.system && <Badge variant="outline">Custom</Badge>}
                    </CardTitle>
                    <CardDescription>
                      {t.fields.length} {t.fields.length === 1 ? "field" : "fields"}, {t.entries} {t.entries === 1 ? "entry" : "entries"}
                      {t.description && <span className="mt-1 block">{t.description}</span>}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))
          : Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-36" />)}
      </div>
      <TypeDialog open={open} onOpenChange={setOpen} />
    </DashboardPage>
  );
}
