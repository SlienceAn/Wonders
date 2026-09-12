// 把每張文明紋章圖（civs/<slug>/emblem/<slug>.webp）裁到實際圖案的邊界，再重新置中貼回
// 統一留白比例的正方形畫布——修法跟 normalize-watermarks.mjs 處理圖徽（ui_icon/*）一樣，
// 紋章原始畫布是 450×280、四周留了大片透明空白，物件同樣是先裁再貼，圖案才會跟圖徽一樣
// 填得滿、視覺大小才會一致。一次性整理腳本，用法：node scripts/normalize-emblems.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "civs");

const ALPHA_THRESHOLD = 10;
const CONTENT_FILL_RATIO = 0.86; // 圖案內容佔輸出正方形畫布的比例，跟圖徽同一套留白比例
const BBOX_PADDING = 3; // 裁切邊界時額外保留的緩衝像素，避免貼到圖案邊緣
const MIN_CANVAS = 200;
const MAX_CANVAS = 450;

function findContentBBox(data, width, height, channels) {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * channels + 3];
      if (a > ALPHA_THRESHOLD) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null; // 完全透明，沒有內容
  return {
    left: Math.max(0, minX - BBOX_PADDING),
    top: Math.max(0, minY - BBOX_PADDING),
    right: Math.min(width, maxX + 1 + BBOX_PADDING),
    bottom: Math.min(height, maxY + 1 + BBOX_PADDING),
  };
}

async function normalize(file) {
  const ext = path.extname(file).toLowerCase();
  const meta = await sharp(file).metadata();
  if (!meta.hasAlpha) return { file, skipped: "no alpha channel" };

  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bbox = findContentBBox(data, info.width, info.height, info.channels);
  if (!bbox) return { file, skipped: "fully transparent" };

  const cropW = bbox.right - bbox.left;
  const cropH = bbox.bottom - bbox.top;

  const targetSize = Math.round(
    Math.min(MAX_CANVAS, Math.max(MIN_CANVAS, Math.max(cropW, cropH) / CONTENT_FILL_RATIO)),
  );

  const cropped = sharp(file).extract({ left: bbox.left, top: bbox.top, width: cropW, height: cropH });

  let pipeline = cropped.resize(targetSize, targetSize, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });

  pipeline = ext === ".webp" ? pipeline.webp({ quality: 90 }) : pipeline.png({ compressionLevel: 9, adaptiveFiltering: true, palette: true });

  const buffer = await pipeline.toBuffer();
  fs.writeFileSync(file, buffer);

  return {
    file,
    before: `${info.width}x${info.height}`,
    contentRatio: `${((cropW / info.width) * 100).toFixed(0)}%x${((cropH / info.height) * 100).toFixed(0)}%`,
    after: `${targetSize}x${targetSize}`,
  };
}

const files = fs
  .readdirSync(ROOT)
  .map((slug) => path.join(ROOT, slug, "emblem"))
  .filter((dir) => fs.existsSync(dir))
  .flatMap((dir) =>
    fs
      .readdirSync(dir)
      .filter((f) => /\.(png|webp)$/i.test(f))
      .map((f) => path.join(dir, f)),
  );

let done = 0;
let skipped = 0;
for (const file of files) {
  const r = await normalize(file);
  if (r.skipped) {
    console.log(`  SKIP ${path.relative(ROOT, file)}: ${r.skipped}`);
    skipped++;
  } else {
    console.log(
      `  ${path.relative(ROOT, file)}: ${r.before} (content ${r.contentRatio}) -> ${r.after} square, content ${(CONTENT_FILL_RATIO * 100).toFixed(0)}% filled`,
    );
    done++;
  }
}
console.log(`\nDone: ${done} normalized, ${skipped} skipped, ${files.length} total`);
