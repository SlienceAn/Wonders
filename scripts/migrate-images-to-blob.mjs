// 把 public/images/civs 底下現有的 .webp 圖片搬到 Vercel Blob，路徑規則跟本機資料夾結構
// 一一對應（civs/icons/xxx.webp 這樣），跟 civs.ts 的 8 個 resolver／blobImages.ts 用的
// "civs/" 前綴一致。只搬 .webp——舊的 .jpg/.png 已經清掉，之後直接用後臺重新上傳即可。
// monastery、monastery_real 兩個資料夾是 monasteries.ts 自己的系統（沒有對應的後臺上傳
// 類型），不在這次搬遷範圍內。
//
// 用法：BLOB_READ_WRITE_TOKEN=xxx node scripts/migrate-images-to-blob.mjs
// 只需要跑一次；之後新圖片一律透過後臺上傳，直接寫進 Blob。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "civs");
const EXCLUDE_DIRS = new Set(["monastery", "monastery_real"]);

function walk(dir, relBase = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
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

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("缺少 BLOB_READ_WRITE_TOKEN 環境變數，去 Vercel 專案的 Storage 分頁複製後帶著跑：");
    console.error("BLOB_READ_WRITE_TOKEN=xxx node scripts/migrate-images-to-blob.mjs");
    process.exit(1);
  }

  const files = walk(ROOT);
  console.log(`找到 ${files.length} 張 .webp 圖片要搬`);

  let ok = 0;
  for (const rel of files) {
    const pathname = `civs/${rel}`;
    const buffer = fs.readFileSync(path.join(ROOT, rel));
    await put(pathname, buffer, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    ok++;
    console.log(`[${ok}/${files.length}] ${pathname}`);
  }

  console.log(`完成，共搬 ${ok} 張圖片`);
}

main();
