import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import {
  ASSETS_QUERY,
  ASSETS_BY_TYPE_QUERY,
  ASSETS_SEARCH_QUERY,
  ASSETS_SEARCH_AND_TYPE_QUERY,
} from "@/sanity/lib/queries";
import { VaultClient } from "@/app/components/VaultClient";
import type { AssetData } from "@/app/components/AssetCard";

async function fetchAssets(filter?: string, q?: string): Promise<AssetData[]> {
  if (filter && q) {
    const { data } = await sanityFetch({
      query: ASSETS_SEARCH_AND_TYPE_QUERY,
      params: { type: filter, q: `${q}*` },
    });
    return (data ?? []) as unknown as AssetData[];
  }
  if (filter) {
    const { data } = await sanityFetch({
      query: ASSETS_BY_TYPE_QUERY,
      params: { type: filter },
    });
    return (data ?? []) as unknown as AssetData[];
  }
  if (q) {
    const { data } = await sanityFetch({
      query: ASSETS_SEARCH_QUERY,
      params: { q: `${q}*` },
    });
    return (data ?? []) as unknown as AssetData[];
  }
  const { data } = await sanityFetch({ query: ASSETS_QUERY });
  return (data ?? []) as unknown as AssetData[];
}

export default async function HomePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await props.searchParams;
  const filter = typeof params.filter === "string" ? params.filter : undefined;
  const q = typeof params.q === "string" ? params.q : undefined;
  
  const assets = await fetchAssets(filter, q);

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <VaultClient assets={assets} />
    </Suspense>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-surface rounded-lg border border-border overflow-hidden"
          >
            <div className="aspect-ratio: 10/7 bg-background animate-shimmer bg-size-[200%_100%] bg-linear-gradient(to_right,_from_background,_via_surface-hover,_to_background)" />
            <div className="p-3.5 space-y-2">
              <div className="h-4 bg-surface-hover rounded-sm w-3/4" />
              <div className="h-3 bg-surface-hover rounded-sm w-1/2" />
              <div className="flex gap-1.5">
                <div className="h-5 bg-surface-hover rounded-full w-12" />
                <div className="h-5 bg-surface-hover rounded-full w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
