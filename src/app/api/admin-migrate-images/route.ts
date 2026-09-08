import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { auth } from "@/auth";

// 一次性搬遷用：把 public/images/civs 底下現有的 .webp 圖片搬進 Vercel Blob。
// 跟 scripts/migrate-images-to-blob.mjs 是同一套邏輯，差別是這個版本跑在正式站的
// server 上，直接用 Vercel 環境裡已經有的 BLOB_READ_WRITE_TOKEN，不用把 token
// 複製到本機。等搬完這個路由就不需要了，可以整個刪掉。
const ROOT = path.join(process.cwd(), "public", "images", "civs");
const EXCLUDE_DIRS = new Set(["monastery", "monastery_real"]);

function walk(dir: string, relBase = ""): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      files.push(...walk(path.join(dir, entry.name), rel));
    } else if (/\.webp$/i.test(entry.name)) {
      files.push(rel);
    }
  }
  return files;
}

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }

  const files = walk(ROOT);
  const uploaded: string[] = [];
  const failed: { file: string; error: string }[] = [];

  for (const rel of files) {
    const pathname = `civs/${rel}`;
    try {
      const buffer = fs.readFileSync(path.join(ROOT, rel));
      await put(pathname, buffer, {
        access: "public",
        contentType: "image/webp",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
      uploaded.push(pathname);
    } catch (err) {
      failed.push({ file: pathname, error: err instanceof Error ? err.message : String(err) });
    }
  }

  return NextResponse.json({ total: files.length, uploaded: uploaded.length, failed });
}
