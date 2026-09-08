import { NextResponse } from "next/server";
import { auth } from "@/auth";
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
  // src/proxy.ts 已經攔過一次，這裡是第二層真檢查——proxy 不是唯一防線。
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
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
  //
  // 這裡包 try/catch 是因為 writeWonderOverrides 目前還是寫本機檔案系統（見
  // wonderOverrides.ts），Vercel 正式環境的檔案系統是唯讀的，寫入很可能直接丟例外——
  // 跟 /api/upload 之前線上炸過的裸 500 是同一種病，先讓錯誤訊息看得到。
  try {
    if (Object.keys(safePatch).length > 0 || safeClear.length > 0) {
      writeWonderOverrides(nameEn, safePatch, safeClear);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: `儲存失敗：${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    );
  }
}
