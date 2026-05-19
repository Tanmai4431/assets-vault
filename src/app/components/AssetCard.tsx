"use client";

import Image from "next/image";
import { TagBadge } from "./TagBadge";
import { urlFor } from "@/sanity/lib/image";

export interface AssetData {
  _id: string;
  title: string;
  assetType: string;
  url?: string;
  tags?: string[];
  createdAt: string;
  image?: {
    asset?: { _id: string; url: string; metadata?: { lqip?: string; dimensions?: { width: number; height: number } } };
    alt?: string;
  };
  file?: {
    asset?: { _id: string; url: string; originalFilename?: string };
  };
  fileType?: string;
  thumbnail?: unknown;
}

/* ── Type badge icons ─────────────────────────────── */

const TYPE_BADGE: Record<string, { icon: React.ReactNode; bg: string }> = {
  url: {
    bg: "bg-blue-500",
    icon: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  image: {
    bg: "bg-green-500",
    icon: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    ),
  },
  pdf: {
    bg: "bg-red-500",
    icon: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
      </svg>
    ),
  },
  screenshot: {
    bg: "bg-purple-500",
    icon: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    ),
  },
};

/* ── Placeholder for PDF type ─────────────────────── */

function PdfPlaceholder() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 gap-2">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="text-red-500">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xs font-bold text-red-500 uppercase tracking-wide">PDF Document</span>
    </div>
  );
}

/* ── URL placeholder ──────────────────────────────── */

function UrlPlaceholder() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-blue-50 gap-2">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      <span className="text-xs font-medium text-blue-600">URL Bookmark</span>
    </div>
  );
}

/* ── Helpers ──────────────────────────────────────── */

function getImageUrl(asset: AssetData): string | null {
  if (asset.image?.asset) {
    return urlFor(asset.image).width(400).height(240).fit("crop").url();
  }
  return null;
}

function getLqip(asset: AssetData): string | undefined {
  return asset.image?.asset?.metadata?.lqip;
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();

  // Reset time to midnight to calculate pure calendar days difference
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  
  const diffTime = todayDate.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 7) return `${diffDays} days ago`;
  
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays < 30) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffDays < 365) return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
}

/* ── Card Component ───────────────────────────────── */

export function AssetCard({
  asset,
  onDelete,
  index = 0,
}: {
  asset: AssetData;
  onDelete: (id: string) => void;
  index?: number;
}) {
  const imageUrl = getImageUrl(asset);
  const lqip = getLqip(asset);
  const badge = TYPE_BADGE[asset.assetType] || TYPE_BADGE.url;

  const handleOpen = () => {
    if (asset.assetType === "url" && asset.url) {
      window.open(asset.url, "_blank", "noopener,noreferrer");
    } else if (asset.assetType === "pdf" && asset.file?.asset?.url) {
      window.open(asset.file.asset.url, "_blank", "noopener,noreferrer");
    } else if (imageUrl) {
      window.open(asset.image?.asset?.url || imageUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    let text = "";
    if (asset.url) text = asset.url;
    else if (asset.file?.asset?.url) text = asset.file.asset.url;
    else if (asset.image?.asset?.url) text = asset.image.asset.url;
    if (text) await navigator.clipboard.writeText(text);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this asset?")) onDelete(asset._id);
  };

  return (
    <div
      onClick={handleOpen}
      style={{ animationDelay: `${index * 75}ms`, animationFillMode: "both" }}
      className="group bg-linear-to-br from-[#f4f7ff] via-[#eef4ff] to-[#e8f0ff] rounded-[24px] overflow-hidden shadow-[0_4px_16px_-4px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_12px_30px_-4px_rgba(45,212,191,0.15)] transition-all duration-300 cursor-pointer animate-slide-up"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[5/3] overflow-hidden bg-gray-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={asset.image?.alt || asset.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            placeholder={lqip ? "blur" : "empty"}
            blurDataURL={lqip}
          />
        ) : asset.assetType === "pdf" ? (
          <PdfPlaceholder />
        ) : asset.assetType === "url" ? (
          <UrlPlaceholder />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-light">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}

        {/* Type badge (top-right) */}
        <span className={`absolute top-2 right-2 w-5 h-5 rounded flex items-center justify-center ${badge.bg} shadow-sm`}>
          {badge.icon}
        </span>

        {/* Hover actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
          <button onClick={handleCopy} className="p-2 bg-white/90 rounded-lg text-foreground hover:bg-white shadow cursor-pointer" aria-label="Copy link" title="Copy">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
          <button onClick={handleDelete} className="p-2 bg-white/90 rounded-lg text-red-500 hover:bg-red-50 shadow cursor-pointer" aria-label="Delete" title="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3,6 5,6 21,6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-sm font-semibold text-slate-800 leading-snug truncate mb-1">
          {asset.title}
        </h3>

        {/* Metadata line */}
        <p className="text-xs text-muted truncate mb-2">
          {asset.assetType === "url" && asset.url
            ? asset.url.replace(/^https?:\/\//, "").replace(/\/$/, "")
            : asset.file?.asset?.originalFilename
              ? `${asset.file.asset.originalFilename}`
              : null}
          {asset.createdAt && (
            <span>
              {(asset.url || asset.file?.asset?.originalFilename) && " · "}
              {formatDate(asset.createdAt)}
            </span>
          )}
        </p>

        {/* Tags */}
        {asset.tags && asset.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {asset.tags.slice(0, 3).map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
            {asset.tags.length > 3 && (
              <span className="text-[10px] text-muted-light font-medium px-1 py-0.5">
                +{asset.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
