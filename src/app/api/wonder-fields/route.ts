import { NextResponse } from "next/server";
import { civs } from "@/lib/civs";
import {
  WONDER_OVERRIDE_KEYS,
  writeWonderOverrides,
  type WonderOverrideFields,
  type WonderOverrideKey,
} from "@/lib/wonderOverrides";

function isOverrideKey(key: string): key is WonderOverrideKey {
  return (WONDER_OVERRIDE_KEYS as readonly string[]).includes(key);
}

const VALID_STATUS = new Set(["intact", "partial", "gone"]);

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
  if (
    "preservationStatus" in patch &&
    patch.preservationStatus !== undefined &&
    !VALID_STATUS.has(patch.preservationStatus)
  ) {
    return NextResponse.json({ error: "保存狀態值無效" }, { status: 400 });
  }

  const safePatch: WonderOverrideFields = {};
  for (const [key, value] of Object.entries(patch)) {
    if (isOverrideKey(key)) (safePatch as Record<string, unknown>)[key] = value;
  }
  const safeClear: WonderOverrideKey[] = Array.isArray(clear) ? clear.filter(isOverrideKey) : [];

  // 同一顆存檔鈕會一起打這裡跟 /api/civ-fields；只改了文明資料的那次存檔，這裡收到
  // 的 patch／clear 是空的，不寫檔——不然光是編輯文明資料就會順便生出一份空的
  // wonderOverrides.json。
  if (Object.keys(safePatch).length > 0 || safeClear.length > 0) {
    writeWonderOverrides(nameEn, safePatch, safeClear);
  }

  return NextResponse.json({ ok: true });
}
