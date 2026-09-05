import fs from "node:fs";
import path from "node:path";

const OVERRIDES_PATH = path.join(process.cwd(), "data", "civOverrides.json");

type CivOverrides = Record<string, { desc?: string }>;

// 本機後台編輯文明簡介用的覆寫檔：civs.ts 裡的 desc 是寫死在原始碼裡的字串，後台沒辦法
// 直接改到它，所以另外開一個 JSON 存覆寫值，讀取文明資料時再疊上去，不動 civs.ts 本身。
export function readCivOverrides(): CivOverrides {
  try {
    const raw = fs.readFileSync(OVERRIDES_PATH, "utf-8");
    return JSON.parse(raw) as CivOverrides;
  } catch {
    return {};
  }
}

export function writeCivDescOverride(nameEn: string, desc: string): void {
  const overrides = readCivOverrides();
  overrides[nameEn] = { ...overrides[nameEn], desc };
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`);
}
