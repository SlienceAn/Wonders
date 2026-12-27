// fs-free civ helpers — safe to import from client components.
// civs.ts (server-only, reads the filesystem for image resolution) re-exports these.

export function slugify(nameEn: string): string {
  return nameEn.toLowerCase();
}

export const CONTINENTS = ["美洲", "歐洲", "亞洲", "非洲"] as const;
export type Continent = (typeof CONTINENTS)[number];

const REGION_TO_CONTINENT: Record<string, Continent> = {
  中美洲: "美洲",
  南美洲: "美洲",
  北歐: "歐洲",
  南歐: "歐洲",
  東歐: "歐洲",
  西歐: "歐洲",
  中歐: "歐洲",
  巴爾幹: "歐洲",
  義大利: "歐洲",
  西南歐: "歐洲",
  古希臘: "歐洲",
  地中海: "歐洲",
  中亞: "亞洲",
  中東: "亞洲",
  南亞: "亞洲",
  東亞: "亞洲",
  東南亞: "亞洲",
  高加索: "亞洲",
  北非: "非洲",
  東非: "非洲",
  西非: "非洲",
};

export function getCivContinent(region: string): Continent | undefined {
  return REGION_TO_CONTINENT[region];
}

// 首頁篩選／卡片標籤用的地區分組：中東在 REGION_TO_CONTINENT 裡併入亞洲，但使用者在
// 卡片上看到的地區標籤跟篩選 pill 列必須是同一套分類，不然「亞洲」篩選到底包不包含
// 中東會讓人猜不透。這裡把中東獨立成跟四大洲平行的第五個分組，只用於首頁的篩選與
// 卡片顯示，不影響 REGIONS／getCivContinent 原本給後台下拉選單用的細分類。
export const FILTER_REGIONS = ["歐洲", "亞洲", "非洲", "美洲", "中東"] as const;
export type FilterRegion = (typeof FILTER_REGIONS)[number];

export function getFilterRegion(region: string): FilterRegion | undefined {
  if (region === "中東") return "中東";
  return getCivContinent(region);
}

// 後台的地區欄位要用下拉選單而不是自由輸入：這個字串同時是「地區分類」的顯示文字，
// 也是洲別篩選（getCivContinent）的查表 key，打錯字不會報錯，只會讓那個文明從所有
// 洲別篩選裡靜靜消失。選單直接列出這份查表本身收錄的地區，永遠不會選到查不到的值。
export const REGIONS = Object.keys(REGION_TO_CONTINENT).sort((a, b) =>
  a.localeCompare(b, "zh-Hant"),
);

// 文明分類原始字串是複合詞（如「大象與海軍文明」），拆成單一標籤
// （大象、海軍），篩選時符合其中一項即算符合條件。
const CIV_TYPE_TAG_ALIASES: Record<string, string> = {
  弓箭手: "弓兵",
  防禦性: "防禦",
  攻城武器: "攻城",
};

export function getCivTypeTags(civType: string): string[] {
  const base = civType.replace(/文明$/, "");
  return base
    .split(/與|及|和/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((tag) => CIV_TYPE_TAG_ALIASES[tag] ?? tag);
}
