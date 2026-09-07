import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { civs, slugify } from "@/lib/civs";
import { UPLOAD_EXTENSIONS, UPLOAD_TYPES, type UploadType } from "@/lib/uploadTypes";

const CIV_IMAGE_DIR = path.join(process.cwd(), "public", "images", "civs");

const TYPE_TO_DIR: Record<UploadType, string> = {
  wonder: CIV_IMAGE_DIR,
  castle: path.join(CIV_IMAGE_DIR, "castle"),
  official_preview: path.join(CIV_IMAGE_DIR, "official_preview"),
  castle_prototype: path.join(CIV_IMAGE_DIR, "castle_prototype"),
  icon: path.join(CIV_IMAGE_DIR, "icons"),
  unique_unit: path.join(CIV_IMAGE_DIR, "unique_unit"),
  watermark: path.join(CIV_IMAGE_DIR, "ui_icon"),
  real_wonder: path.join(CIV_IMAGE_DIR, "real_wonders"),
};

const VALID_TYPES = new Set(UPLOAD_TYPES.map((t) => t.value));

export async function POST(request: Request) {
  // 僅限本機開發模式使用，正式建置／部署一律回 404
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const nameEn = formData.get("nameEn");
  const type = formData.get("type");
  const file = formData.get("file");
  const slotRaw = formData.get("slot");

  if (typeof nameEn !== "string" || !civs.some((c) => c.nameEn === nameEn)) {
    return NextResponse.json({ error: "無效的文明" }, { status: 400 });
  }
  if (typeof type !== "string" || !VALID_TYPES.has(type as UploadType)) {
    return NextResponse.json({ error: "無效的圖片類型" }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "請選擇檔案" }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!UPLOAD_EXTENSIONS.includes(ext)) {
    return NextResponse.json(
      { error: `不支援的副檔名，僅接受 ${UPLOAD_EXTENSIONS.join("、")}` },
      { status: 400 },
    );
  }

  // 城堡原型建築可能不只一處，第 n 處對應 <slug>-n；其他圖片類型一個文明只有一張，
  // 沿用原本沒有序號的檔名。slot 只在 castle_prototype 有意義，其他類型忽略它。
  const slot = typeof slotRaw === "string" ? Number(slotRaw) : null;
  const targetDir = TYPE_TO_DIR[type as UploadType];
  const slug = slugify(nameEn);
  const base = type === "castle_prototype" && slot ? `${slug}-${slot}` : slug;

  fs.mkdirSync(targetDir, { recursive: true });

  // 清掉同一個 base 名稱下其他副檔名的舊檔，避免解析優先權較高的舊圖蓋掉新上傳的圖
  for (const otherExt of UPLOAD_EXTENSIONS) {
    const otherPath = path.join(targetDir, `${base}${otherExt}`);
    if (fs.existsSync(otherPath)) {
      fs.unlinkSync(otherPath);
    }
  }

  // 不管上傳的原始格式是什麼，一律轉成 .webp 存檔（檔案更小、載入更快）
  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const webpBuffer = await sharp(inputBuffer).webp({ quality: 82 }).toBuffer();
  const targetPath = path.join(targetDir, `${base}.webp`);
  fs.writeFileSync(targetPath, webpBuffer);

  const publicPath = targetPath
    .replace(path.join(process.cwd(), "public"), "")
    .split(path.sep)
    .join("/");

  return NextResponse.json({ ok: true, path: publicPath });
}
