// 壓縮 public/images/civs 底下的圖片，加了新圖片之後可以重跑這支腳本。
// 用法：pnpm optimize-images
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "civs");

// 資料夾別的最大寬度上限：依實際顯示尺寸抓一個保守值（含 retina 2x 空間），
// 新增圖片資料夾類型時可以在這裡補一筆，沒列到的用預設值。
// 現況每個文明是 public/images/civs/<slug>/<type>/ 兩層結構，所以比對的是
// 資料夾路徑「最後一段」（type），不是整個相對路徑，不然 <slug>/<type> 永遠對不上。
const MAX_WIDTH_BY_DIR = {
  wonders: 900, // 奇觀 3D 模型主圖（卡片縮圖＋詳細頁 hero 共用）
  icon: 400,
  castle: 1000,
  emblem: 500,
  monastery: 1000,
};
const DEFAULT_MAX_WIDTH = 1400;

function maxWidthFor(relDir) {
  const type = relDir.split(path.sep).pop();
  return MAX_WIDTH_BY_DIR[type] ?? DEFAULT_MAX_WIDTH;
}

async function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

async function optimize(file) {
  const relDir = path.relative(ROOT, path.dirname(file)) || ".";
  const maxWidth = maxWidthFor(relDir);
  const ext = path.extname(file).toLowerCase();
  const before = fs.statSync(file).size;

  const img = sharp(file, { failOn: "none" });
  const meta = await img.metadata();
  let pipeline = img;

  if (meta.width && meta.width > maxWidth) {
    pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
  }

  if (ext === ".png") {
    pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true, palette: true });
  } else if (ext === ".jpg" || ext === ".jpeg") {
    pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  } else if (ext === ".webp") {
    pipeline = pipeline.webp({ quality: 84 });
  }

  const buffer = await pipeline.toBuffer();

  // 只在確實變小時才覆寫，避免意外把檔案變大
  if (buffer.length < before) {
    fs.writeFileSync(file, buffer);
    return { file, before, after: buffer.length, changed: true };
  }
  return { file, before, after: before, changed: false };
}

const files = await walk(ROOT);
let totalBefore = 0;
let totalAfter = 0;
const results = [];

for (const file of files) {
  try {
    const r = await optimize(file);
    totalBefore += r.before;
    totalAfter += r.after;
    results.push(r);
  } catch (e) {
    console.error("FAILED:", file, e.message);
  }
}

const changed = results.filter((r) => r.changed).sort((a, b) => b.before - b.after - (a.before - a.after));
console.log("Compressed files:");
for (const r of changed) {
  console.log(
    `  ${path.relative(ROOT, r.file)}: ${(r.before / 1024 / 1024).toFixed(2)}MB -> ${(r.after / 1024 / 1024).toFixed(2)}MB`,
  );
}

console.log(`\nTotal: ${(totalBefore / 1024 / 1024).toFixed(1)}MB -> ${(totalAfter / 1024 / 1024).toFixed(1)}MB`);
console.log(`Saved: ${((totalBefore - totalAfter) / 1024 / 1024).toFixed(1)}MB (${(100 * (1 - totalAfter / totalBefore || 0)).toFixed(1)}%)`);
console.log(`Files scanned: ${results.length}, compressed: ${changed.length}`);
