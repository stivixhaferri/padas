"use client";

import { useQuery } from "@tanstack/react-query";

import { queryClient, trpc } from "@/utils/trpc";

/** Reloads everything the dashboard shows about content after a change. */
export const refreshContent = () => queryClient.invalidateQueries({ queryKey: trpc.cms.pathKey() });

export function useContentType(slug: string) {
  const types = useQuery(trpc.cms.types.list.queryOptions());
  return { type: types.data?.find((t) => t.slug === slug), types: types.data ?? [], isPending: types.isPending };
}
