import { NextResponse } from "next/server";
import { civs } from "@/lib/civs";
import {
  CIV_OVERRIDE_KEYS,
  writeCivOverrides,
  type CivOverrideFields,
  type CivOverrideKey,
} from "@/lib/civOverrides";

function isOverrideKey(key: string): key is CivOverrideKey {
  return (CIV_OVERRIDE_KEYS as readonly string[]).includes(key);
}

export async function POST(request: Request) {
  // 僅限本機開發模式使用，正式建置／部署一律回 404
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const nameEn = body?.nameEn;
  const patch = body?.patch;
  const clear = body?.clear;

  if (typeof nameEn !== "string" || !civs.some((c) => c.nameEn === nameEn)) {
    return NextResponse.json({ error: "無效的文明" }, { status: 400 });
  }
  if (patch === null || typeof patch !== "object" || Array.isArray(patch)) {
    return NextResponse.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  if (clear !== undefined && (!Array.isArray(clear) || !clear.every((k) => typeof k === "string"))) {
    return NextResponse.json({ error: "資料格式錯誤" }, { status: 400 });
  }

  // 只接受白名單裡的欄位——不是為了防惡意輸入（這條路只在本機開發模式開放），
  // 而是防手誤：呼叫端如果傳了一個沒對應到表單的鍵名，直接丟掉比默默存進覆寫檔更安全。
  const safePatch: CivOverrideFields = {};
  for (const [key, value] of Object.entries(patch)) {
    if (isOverrideKey(key)) (safePatch as Record<string, unknown>)[key] = value;
  }
  const safeClear: CivOverrideKey[] = Array.isArray(clear) ? clear.filter(isOverrideKey) : [];

  // 兩個分區（文明資料／奇觀地點）共用同一顆存檔鈕，一次存檔會同時打這裡跟
  // /api/wonder-fields；沒改的那一半傳來的 patch／clear 都是空的，不寫檔——不然
  // 光是編輯奇觀地點就會順便在磁碟上生出一份空的 civOverrides.json 異動。
  if (Object.keys(safePatch).length > 0 || safeClear.length > 0) {
    writeCivOverrides(nameEn, safePatch, safeClear);
  }

  return NextResponse.json({ ok: true });
}
