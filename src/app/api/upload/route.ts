import path from "node:path";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { put } from "@vercel/blob";
import sharp from "sharp";
import { auth } from "@/auth";
import { civs, slugify } from "@/lib/civs";
import { UPLOAD_EXTENSIONS, UPLOAD_TYPES, type UploadType } from "@/lib/uploadTypes";

// Blob pathname 前綴，跟 civs.ts 的 resolver／blobImages.ts 的 "civs/" 前綴對應；
// wonder 類型沒有子資料夾，直接放在 civs/ 底下（跟本機檔案系統時代的結構一致）。
const TYPE_TO_PREFIX: Record<UploadType, string> = {
  wonder: "civs",
  castle: "civs/castle",
  official_preview: "civs/official_preview",
  castle_prototype: "civs/castle_prototype",
  icon: "civs/icons",
  unique_unit: "civs/unique_unit",
  watermark: "civs/ui_icon",
  real_wonder: "civs/real_wonders",
};

const VALID_TYPES = new Set(UPLOAD_TYPES.map((t) => t.value));

export async function POST(request: Request) {
  // src/proxy.ts 已經攔過一次，這裡是第二層真檢查——proxy 不是唯一防線。
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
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

  // 城堡原型建築、獨有單位都可能不只一個，第 n 個對應 <slug>-n；其他圖片類型一個
  // 文明只有一張，沿用原本沒有序號的檔名。slot 只在這兩種類型有意義，其他類型忽略它。
  const slot = typeof slotRaw === "string" ? Number(slotRaw) : null;
  const prefix = TYPE_TO_PREFIX[type as UploadType];
  const slug = slugify(nameEn);
  const usesSlot = type === "castle_prototype" || type === "unique_unit";
  const base = usesSlot && slot ? `${slug}-${slot}` : slug;

  // 不管上傳的原始格式是什麼，一律轉成 .webp 存檔（檔案更小、載入更快）。Blob 上同一個
  // pathname 直接覆寫（allowOverwrite），不用像本機檔案系統時代那樣手動清掉舊副檔名的檔案——
  // 反正 Blob 現在只會有 .webp 這一種副檔名。
  //
  // 這段包 try/catch 是因為之前真的線上炸過一次裸 500（Blob store 因為免費額度用完被
  // Vercel 停權），前端只看得到「上傳失敗」、沒有任何實際原因，得改去翻 Vercel 的
  // Function Logs 才找得到真正的錯誤訊息。這裡把例外訊息一起回傳，下次同類問題能直接
  // 從前端看到，不用再繞去後台查 log。
  try {
    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const webpBuffer = await sharp(inputBuffer).webp({ quality: 82 }).toBuffer();
    const pathname = `${prefix}/${base}.webp`;

    const blob = await put(pathname, webpBuffer, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      allowOverwrite: true,
    });

    // 讓 civs.ts 的 resolver（透過 getBlobImageIndex 的快取）立刻看到這張新圖，不用等
    // 被動的定時過期（見 blobImages.ts 的說明，現在改成不主動過期）。用 { expire: 0 }
    // 立即失效，不用 Next 16 建議的 "max"（那個是 stale-while-revalidate，上傳完馬上
    // 重新整理還是會先看到舊圖）。
    revalidateTag("civ-images", { expire: 0 });

    return NextResponse.json({ ok: true, path: blob.url });
  } catch (err) {
    return NextResponse.json(
      { error: `上傳失敗：${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    );
  }
}
