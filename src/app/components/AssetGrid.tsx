"use client";

import { AssetCard, type AssetData } from "./AssetCard";
import { deleteAsset } from "@/app/actions";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function AssetGrid({ assets }: { assets: AssetData[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = async (id: string) => {
    await deleteAsset(id);
    startTransition(() => {
      router.refresh();
    });
  };

  if (assets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted-light mb-4">
          <path d="M20 7h-3a2 2 0 0 1-2-2V2" />
          <path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z" />
          <path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8" />
        </svg>
        <h3 className="text-base font-semibold text-foreground mb-1">No assets yet</h3>
        <p className="text-sm text-muted text-center max-w-xs">
          Use the form above to add your first URL, image, or file to the vault.
        </p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
      {assets.map((asset, index) => (
        <AssetCard key={asset._id} asset={asset} onDelete={handleDelete} index={index} />
      ))}
    </div>
  );
}
