import { NextResponse } from "next/server";
import { auth } from "@/auth";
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
  // src/proxy.ts 已經攔過一次，這裡是第二層真檢查（見 admin/(dashboard)/layout.tsx
  // 同樣的說明）——proxy 不是唯一防線。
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

  // 只接受白名單裡的欄位：一方面防手誤（呼叫端傳了一個沒對應到表單的鍵名，直接丟掉
  // 比默默存進覆寫檔更安全），一方面也是防惡意輸入的最後一道——上面雖然已經驗證過
  // 登入身分，這裡仍然只放行白名單欄位。
  const safePatch: CivOverrideFields = {};
  for (const [key, value] of Object.entries(patch)) {
    if (isOverrideKey(key)) (safePatch as Record<string, unknown>)[key] = value;
  }
  const safeClear: CivOverrideKey[] = Array.isArray(clear) ? clear.filter(isOverrideKey) : [];

  // 兩個分區（文明資料／奇觀地點）共用同一顆存檔鈕，一次存檔會同時打這裡跟
  // /api/wonder-fields；沒改的那一半傳來的 patch／clear 都是空的，不寫檔——不然
  // 光是編輯奇觀地點就會順便在磁碟上生出一份空的 civOverrides.json 異動。
  //
  // 這裡包 try/catch 是因為 writeCivOverrides 目前還是寫本機檔案系統（見
  // civOverrides.ts），Vercel 正式環境的檔案系統是唯讀的，寫入很可能直接丟例外——
  // 跟 /api/upload 之前線上炸過的裸 500 是同一種病，先讓錯誤訊息看得到。
  try {
    if (Object.keys(safePatch).length > 0 || safeClear.length > 0) {
      writeCivOverrides(nameEn, safePatch, safeClear);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: `儲存失敗：${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    );
  }
}
