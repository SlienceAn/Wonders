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
