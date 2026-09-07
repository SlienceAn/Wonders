import fs from "node:fs";
import path from "node:path";
import type { WorldWonder } from "@/lib/wonders";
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
export function readWonderOverrides(): WonderOverrides {
  try {
    const raw = fs.readFileSync(OVERRIDES_PATH, "utf-8");
    return JSON.parse(raw) as WonderOverrides;
  } catch {
    return {};
  }
}

function writeAll(overrides: WonderOverrides): void {
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`);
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

// 只有文明詳細頁這一個讀取點（見 civs/[slug]/page.tsx），所以覆寫在呼叫端疊上去即可，
// 不用像 civs 陣列那樣在模組載入時整批套用。
export function applyWonderOverride(
  nameEn: string,
  wonder: WorldWonder | undefined,
): WorldWonder | undefined {
  if (!wonder) return wonder;
  const override = readWonderOverrides()[nameEn];
  return override ? { ...wonder, ...override } : wonder;
}

export function overriddenWonderKeysFor(nameEn: string): WonderOverrideKey[] {
  const override = readWonderOverrides()[nameEn];
  if (!override) return [];
  return WONDER_OVERRIDE_KEYS.filter((key) => key in override);
}
