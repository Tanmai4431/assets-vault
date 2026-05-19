"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TagBadge } from "./TagBadge";
import Image from "next/image";

export function AddAssetForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  const addTag = (input: string) => {
    const newTags = input
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t && !tags.includes(t));
    if (newTags.length) setTags([...tags, ...newTags]);
    setTagInput("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
    if (e.key === "Backspace" && !tagInput && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    if (selectedFile.type.startsWith("image/")) {
      const objUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objUrl);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const handleThumbSelect = useCallback((selectedFile: File) => {
    if (selectedFile.type.startsWith("image/")) {
      setThumbnail(selectedFile);
      const objUrl = URL.createObjectURL(selectedFile);
      setThumbnailPreviewUrl(objUrl);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (thumbnailPreviewUrl) URL.revokeObjectURL(thumbnailPreviewUrl);
    };
  }, [previewUrl, thumbnailPreviewUrl]);

  const handleDropFile = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDraggingFile(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) handleFileSelect(droppedFile);
    },
    [handleFileSelect]
  );

  const handleDropThumb = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDraggingThumb(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) handleThumbSelect(droppedFile);
    },
    [handleThumbSelect]
  );

  const handleSubmit = async () => {
    if (!url.trim() && !file) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      // Auto-detect type
      let assetType = "url";
      if (file) {
        if (file.type === "application/pdf") assetType = "pdf";
        else if (file.type.startsWith("image/")) assetType = "image";
      }

      formData.set("title", url.trim() || file?.name?.replace(/\.[^/.]+$/, "") || thumbnail?.name?.replace(/\.[^/.]+$/, "") || "Untitled");
      formData.set("assetType", assetType);
      if (url.trim()) formData.set("url", url.trim());
      if (file) formData.set("file", file);
      if (thumbnail) formData.set("thumbnail", thumbnail);
      formData.set("tags", JSON.stringify(tags));

      const response = await fetch("/api/addAsset", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setUrl("");
        setTags([]);
        setTagInput("");
        setFile(null);
        setPreviewUrl(null);
        setThumbnail(null);
        setThumbnailPreviewUrl(null);
        setToast(true);
        setTimeout(() => setToast(false), 3000);
        router.refresh();
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to add asset:", errorData.error || "Unknown error");
      }
    } catch (err) {
      console.error("Network error during submission:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-[24px] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 md:p-8">
        {/* Header */}
        <h2 className="text-xl font-bold text-slate-800 mb-1">Store new asset</h2>
        <p className="text-sm text-slate-500 mb-6">
          Drop a file or paste a link to securely archive it in your vault.
        </p>

        {/* Two-column layout */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left: Inputs */}
          <div className="flex-1 space-y-4">
            <div>
              <label htmlFor="asset-url" className="block text-sm font-medium text-foreground mb-1.5">
                Asset URL
              </label>
              <input
                id="asset-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/resource"
                className="w-full px-3 py-2.5 text-sm bg-surface border border-border rounded-lg placeholder:text-muted-light text-foreground focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label htmlFor="asset-tags" className="block text-sm font-medium text-foreground mb-1.5">
                Tags
              </label>
              <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-surface border border-border rounded-lg focus-within:ring-2 focus-within:ring-accent/30 focus-within:border-accent transition-colors min-h-[42px]">
                {tags.map((tag) => (
                  <TagBadge key={tag} tag={tag} onRemove={() => setTags(tags.filter((t) => t !== tag))} />
                ))}
                <input
                  id="asset-tags"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                  placeholder={tags.length ? "" : "Add tags (separated by commas)"}
                  className="flex-1 min-w-[140px] bg-transparent text-sm text-foreground placeholder:text-muted-light outline-none py-0.5"
                />
              </div>
            </div>
          </div>

          {/* Right: File Upload */}
          <div className="flex-1 flex flex-col sm:flex-row gap-4">
            
            {/* Box 1: Main Asset Upload */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDraggingFile(true); }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDropFile}
              onClick={() => fileInputRef.current?.click()}
              className={`
                flex-1 w-full aspect-square flex flex-col items-center justify-center gap-2 px-4 py-6
                border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 relative overflow-hidden hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(45,212,191,0.2)]
                ${isDraggingFile
                  ? "border-accent bg-accent-light"
                  : file
                    ? "border-green-400 bg-green-50"
                    : "border-teal-100 hover:border-teal-200 bg-[#f4f9f9]/50 hover:bg-[#eef6f7]/80"
                }
              `}
            >
              {previewUrl ? (
                <div className="absolute inset-0 group">
                  <Image src={previewUrl} alt="Asset Preview" className="object-cover w-full h-full" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                    <p className="text-sm font-medium truncate px-4">{file?.name}</p>
                    <p className="text-xs text-white/80 mt-1">Replace asset</p>
                  </div>
                </div>
              ) : file ? (
                <>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
                    <polyline points="20,6 9,17 4,12" />
                  </svg>
                  <p className="text-sm font-medium text-foreground text-center line-clamp-2" title={file.name}>{file.name}</p>
                  <p className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                </>
              ) : (
                <>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-light">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14,2 14,8 20,8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <polyline points="9,15 12,12 15,15" />
                  </svg>
                  <p className="text-sm font-medium text-foreground mt-1">Upload Asset</p>
                  <p className="text-xs text-muted-light text-center">PDF, Image, etc.</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }}
                accept="image/*,.pdf"
                className="hidden"
              />
            </div>

            {/* Box 2: Thumbnail Upload */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDraggingThumb(true); }}
              onDragLeave={() => setIsDraggingThumb(false)}
              onDrop={handleDropThumb}
              onClick={() => thumbInputRef.current?.click()}
              className={`
                flex-1 w-full aspect-square flex flex-col items-center justify-center gap-2 px-4 py-6
                border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 relative overflow-hidden hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(45,212,191,0.2)]
                ${isDraggingThumb
                  ? "border-accent bg-accent-light"
                  : thumbnail
                    ? "border-green-400 bg-green-50"
                    : "border-teal-100 hover:border-teal-200 bg-[#f4f9f9]/50 hover:bg-[#eef6f7]/80"
                }
              `}
            >
              {thumbnailPreviewUrl ? (
                <div className="absolute inset-0 group">
                  <Image src={thumbnailPreviewUrl} alt="Thumbnail Preview" className="object-cover w-full h-full" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                    <p className="text-sm font-medium truncate px-4">{thumbnail?.name}</p>
                    <p className="text-xs text-white/80 mt-1">Replace thumbnail</p>
                  </div>
                </div>
              ) : (
                <>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-light">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p className="text-sm font-medium text-foreground mt-1">Upload Thumbnail</p>
                  <p className="text-xs text-muted-light text-center">Images only</p>
                </>
              )}
              <input
                ref={thumbInputRef}
                type="file"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleThumbSelect(f); }}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end mt-5">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || (!url.trim() && !file)}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-linear-to-r from-teal-400 to-cyan-500 text-white rounded-full shadow-md shadow-cyan-500/20 hover:scale-105 hover:shadow-[0_0_20px_rgba(45,212,191,0.4)] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-cyan-500/20"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </>
            ) : (
              "Confirm Deposit"
            )}
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div className="flex items-center gap-2.5 px-4 py-3 bg-surface border border-border rounded-xl shadow-lg">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
            <span className="text-sm font-medium text-foreground">Asset saved to vault</span>
          </div>
        </div>
      )}
    </>
  );
}
