// 覆寫欄位的白名單，跟型別。獨立成沒有任何執行期依賴（只有 type-only import）的檔案，
// 是因為後台的 client component 需要在瀏覽器端知道這份清單（存檔時要比對「這個欄位
// 改過了嗎」），但 civOverrides.ts／wonderOverrides.ts 兩個檔案頂端都 import 了
// node:fs——client component 只要沿著 import 鏈碰到任何一個用 fs 的模組，Next.js
// 打包瀏覽器端程式碼就會直接建置失敗。這份清單本身跟檔案系統無關，拆出來就能兩邊共用。
import type { Civ } from "@/lib/civs";
import type { WorldWonder } from "@/lib/wonders";

export const CIV_OVERRIDE_KEYS = [
  "icon",
  "civType",
  "region",
  "architecture",
  "expansion",
  "desc",
  "iconTrivia",
  "watermarkTrivia",
  "uniqueUnit",
  "uniqueTechs",
  "uniqueUnitDetails",
  "uniqueTechDetails",
  "civBonuses",
  "teamBonus",
  "historicalBasis",
  "historicalBasisNote",
  "castlePrototypeNames",
  "castleSource",
] as const satisfies readonly (keyof Civ)[];

export type CivOverrideKey = (typeof CIV_OVERRIDE_KEYS)[number];
export type CivOverrideFields = Partial<Pick<Civ, CivOverrideKey>>;

export const WONDER_OVERRIDE_KEYS = [
  "worldWonder",
  "constructionPeriod",
  "modernCountry",
  "modernCity",
  "preservationStatus",
] as const satisfies readonly (keyof WorldWonder)[];

export type WonderOverrideKey = (typeof WONDER_OVERRIDE_KEYS)[number];
export type WonderOverrideFields = Partial<Pick<WorldWonder, WonderOverrideKey>>;
