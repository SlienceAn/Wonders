import fs from "node:fs";
import path from "node:path";
import type { Civ } from "@/lib/civs";
import { CIV_OVERRIDE_KEYS, type CivOverrideKey, type CivOverrideFields } from "@/lib/overrideKeys";

export { CIV_OVERRIDE_KEYS };
export type { CivOverrideKey, CivOverrideFields };

const OVERRIDES_PATH = path.join(process.cwd(), "data", "civOverrides.json");

// 白名單本身（哪些欄位可以覆寫）定義在 overrideKeys.ts，這裡只管怎麼讀寫。刻意排除
// 三種東西：nameZh／nameEn 是跨檔案的識別鍵（monasteries.ts 的 CIV_GROUPS、wonders.ts
// 的 nameZh 比對、圖片檔名的 slug 來源全部依賴它們），後台改了名稱、其他資料表對不上
// 就會整批消失；castleReference 是城堡考究長文，需要查證史料、搭配文繞圖排版與來源
// 連結，不適合塞進通用文字框。其餘欄位都是純顯示用的字串／陣列，改壞了最多就是這個
// 文明的資料難看，不會波及別人。
type CivOverrides = Record<string, CivOverrideFields>;

// civs.ts 裡的每一筆文明是寫死在原始碼裡的字面值，後台沒辦法直接改到它，所以另外開一個
// JSON 存逐欄位的覆寫值，讀取文明資料時再疊上去（見 applyCivOverrides），不動 civs.ts 本身。
// 這是刻意選的權宜作法：跟現有機制同一個模式，日後若真的要換成資料庫，讀取介面不用變，
// 只是把「疊 JSON」換成「疊資料庫查詢結果」。
// applyCivOverrides 在 getCivs() 裡對 59 筆文明各跑一次，overriddenKeysFor 每個後台
// 頁面也會逐筆呼叫——如果每次都重新讀檔＋parse，一次頁面渲染／建置就會把同一個檔案
// 讀個幾十到幾百遍。這裡用一個模組層級變數記住上次讀到的結果，同一個 server 執行個體
// 存活期間只讀一次；writeCivOverrides 寫入成功後直接把新內容塞進這個變數，下一次讀取
// 不用重新從磁碟讀回來。
let cache: CivOverrides | null = null;

export function readCivOverrides(): CivOverrides {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(OVERRIDES_PATH, "utf-8");
    cache = JSON.parse(raw) as CivOverrides;
  } catch {
    cache = {};
  }
  return cache;
}

function writeAll(overrides: CivOverrides): void {
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`);
  cache = overrides;
}

// patch 裡的欄位＝設成這個值；clear 裡的欄位＝從覆寫檔整條移除，讓那個欄位重新讀回
// civs.ts 的原始值。兩者分開而不是「patch 裡給 undefined 代表清除」，是因為 JSON
// 裡沒有 undefined，一個欄位「不存在」跟「存在但是空字串／空陣列」是兩種不同的意思——
// 「清除」必須是明確的動作，不能靠序列化的意外行為去猜。
export function writeCivOverrides(
  nameEn: string,
  patch: CivOverrideFields,
  clear: CivOverrideKey[] = [],
): void {
  const overrides = readCivOverrides();
  const next: CivOverrideFields = { ...overrides[nameEn], ...patch };
  for (const key of clear) delete next[key];

  if (Object.keys(next).length === 0) {
    delete overrides[nameEn];
  } else {
    overrides[nameEn] = next;
  }
  writeAll(overrides);
}

// civs 陣列（civs.ts）在模組載入時就對每一筆套用這個函式一次，所以全站不管從哪裡
// 讀 civs 都會自動拿到覆寫後的值，不用每個呼叫端各自記得去疊一次。
export function applyCivOverrides(civ: Civ): Civ {
  const override = readCivOverrides()[civ.nameEn];
  return override ? { ...civ, ...override } : civ;
}

export function overriddenKeysFor(nameEn: string): CivOverrideKey[] {
  const override = readCivOverrides()[nameEn];
  if (!override) return [];
  return CIV_OVERRIDE_KEYS.filter((key) => key in override);
}
