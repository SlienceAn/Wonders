import fs from "node:fs";
import path from "node:path";

export type MonasteryGroup = {
  id: string;
  styleName: string;
  imageSrc: string | null;
  /** 共用此修道院模組的文明（nameEn），資料尚待整理時留空 */
  civs: string[];
};

const MONASTERY_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "civs",
  "monastery",
);

function labelFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, "");
  return withoutExt.replace(/-Photoroom$/i, "");
}

// 讀取 public/images/civs/monastery/ 底下的所有圖片，動態組成模組清單
export function getMonasteryGroups(): MonasteryGroup[] {
  let filenames: string[] = [];
  try {
    filenames = fs
      .readdirSync(MONASTERY_DIR)
      .filter((name) => /\.(png|jpe?g|webp)$/i.test(name))
      .sort((a, b) => a.localeCompare(b, "zh-Hant"));
  } catch {
    return [];
  }

  return filenames.map((filename, i) => ({
    id: `group-${i + 1}`,
    styleName: labelFromFilename(filename),
    imageSrc: `/images/civs/monastery/${filename}`,
    civs: [],
  }));
}
