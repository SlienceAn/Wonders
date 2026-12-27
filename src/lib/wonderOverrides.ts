import fs from "node:fs";
import path from "node:path";
import { getWonderByCivNameZh, type WorldWonder } from "@/lib/wonders";
import {
  WONDER_OVERRIDE_KEYS,
  type WonderOverrideKey,
  type WonderOverrideFields,
} from "@/lib/overrideKeys";

export { WONDER_OVERRIDE_KEYS };
export type { WonderOverrideKey, WonderOverrideFields };

const OVERRIDES_PATH = path.join(process.cwd(), "data", "wonderOverrides.json");

// 白名單定義在 overrideKeys.ts。wonders.ts 的 nameZh 是拿來跟 civs.ts 對應的查表 key
// （getWonderByCivNameZh），不開放編輯；奇觀本身的長篇文章在 content/wonders/*.md，
// 也不在這裡編。其餘的地點資料都是純顯示用的欄位。
type WonderOverrides = Record<string, WonderOverrideFields>;

// 覆寫檔的 key 是文明的 nameEn（跟 civOverrides.json 一致），不是 wonders.ts 自己的
// nameZh —— wonders.ts 的 nameZh 是「日本」這種簡稱而非固定格式，用文明的 nameEn
// 當外部索引鍵才不會跟 wonders.ts 內部的比對邏輯耦合在一起。
// 跟 civOverrides.ts 一樣的道理：文明詳細頁、後台列表頁都會逐筆呼叫
// applyWonderOverride／overriddenWonderKeysFor，不快取的話同一次渲染會把這個檔案
// 讀個幾十遍。用模組層級變數記住上次讀到的結果，寫入成功後直接更新這個變數。
let cache: WonderOverrides | null = null;

export function readWonderOverrides(): WonderOverrides {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(OVERRIDES_PATH, "utf-8");
    cache = JSON.parse(raw) as WonderOverrides;
  } catch {
    cache = {};
  }
  return cache;
}

function writeAll(overrides: WonderOverrides): void {
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`);
  cache = overrides;
}

export function writeWonderOverrides(
  nameEn: string,
  patch: WonderOverrideFields,
  clear: WonderOverrideKey[] = [],
): void {
  const overrides = readWonderOverrides();
  const next: WonderOverrideFields = { ...overrides[nameEn], ...patch };
  for (const key of clear) delete next[key];

  if (Object.keys(next).length === 0) {
    delete overrides[nameEn];
  } else {
    overrides[nameEn] = next;
  }
  writeAll(overrides);
}

// 文明詳細頁三視角＋首頁卡片都是讀取點，覆寫在呼叫端疊上去即可，不用像 civs 陣列那樣
// 在模組載入時整批套用。
export function applyWonderOverride(
  nameEn: string,
  wonder: WorldWonder | undefined,
): WorldWonder | undefined {
  if (!wonder) return wonder;
  const override = readWonderOverrides()[nameEn];
  return override ? { ...wonder, ...override } : wonder;
}

// getWonderByCivNameZh＋applyWonderOverride 這組查詢固定一起出現（文明詳細頁三視角、
// 首頁卡片皆如此），包成一個函式避免呼叫端各自重複這兩行
export function getCivWonder(civ: {
  nameEn: string;
  nameZh: string;
}): WorldWonder | undefined {
  return applyWonderOverride(civ.nameEn, getWonderByCivNameZh(civ.nameZh));
}

export function overriddenWonderKeysFor(nameEn: string): WonderOverrideKey[] {
  const override = readWonderOverrides()[nameEn];
  if (!override) return [];
  return WONDER_OVERRIDE_KEYS.filter((key) => key in override);
}
