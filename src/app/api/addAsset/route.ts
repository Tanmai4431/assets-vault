import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";
import { token } from "@/sanity/lib/token";

const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const title = formData.get("title") as string;
    const assetType = formData.get("assetType") as string;
    const url = formData.get("url") as string | null;
    const file = formData.get("file") as File | null;
    const thumbnail = formData.get("thumbnail") as File | null;
    const tagsRaw = formData.get("tags") as string;
    const tags: string[] = tagsRaw ? JSON.parse(tagsRaw) : [];

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Build the document
    const doc: { _type: string; [key: string]: unknown } = {
      _type: "asset",
      title: title.trim(),
      assetType,
      tags,
      createdAt: new Date().toISOString(),
    };

    if (assetType === "url") {
      if (!url?.trim()) {
        return NextResponse.json({ error: "URL is required for URL assets" }, { status: 400 });
      }
      doc.url = url.trim();
    } else if (assetType === "pdf") {
      if (!file || file.size === 0) {
        return NextResponse.json({ error: "PDF file is required" }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileAsset = await writeClient.assets.upload("file", buffer, {
        filename: file.name,
        contentType: file.type,
      });
      doc.file = {
        _type: "file",
        asset: { _type: "reference", _ref: fileAsset._id },
      };
    } else if (assetType === "image" || assetType === "screenshot") {
      if (!file || file.size === 0) {
        return NextResponse.json({ error: "Image file is required" }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const imageAsset = await writeClient.assets.upload("image", buffer, {
        filename: file.name,
        contentType: file.type,
      });
      doc.image = {
        _type: "image",
        asset: { _type: "reference", _ref: imageAsset._id },
      };
    }

    // Handle separate thumbnail if provided
    if (thumbnail && thumbnail.size > 0 && thumbnail.type.startsWith("image/")) {
      const buffer = Buffer.from(await thumbnail.arrayBuffer());
      const imageAsset = await writeClient.assets.upload("image", buffer, {
        filename: thumbnail.name,
        contentType: thumbnail.type,
      });
      doc.image = {
        _type: "image",
        asset: { _type: "reference", _ref: imageAsset._id },
      };
    }

    const created = await writeClient.create(doc);
    return NextResponse.json({ success: true, doc: created }, { status: 201 });
  } catch (err) {
    console.error("Failed to create asset in API:", err);
    return NextResponse.json({ error: "Failed to create asset." }, { status: 500 });
  }
}
