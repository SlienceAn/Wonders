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

// 各修道院模組（以代表圖片檔名為 key）實際共用該建築模組的文明（nameEn），資料由使用者逐一確認後填入
const CIV_GROUPS: Record<string, string[]> = {
  中國: ["Chinese", "Jurchens", "Wu", "Japanese", "Koreans", "Vietnamese", "Wei", "Shu"],
  保加利亞: ["Bulgarians", "Slavs", "Bohemians", "Poles", "Lithuanians", "Magyars"],
  哥德: ["Celts", "Britons", "Burgundians", "Franks", "Goths", "Teutons", "Vikings"],
  契丹: ["Khitans", "Cumans", "Huns", "Mongols"],
  印度: ["Indians", "Bengalis", "Gurjaras", "Dravidians"],
  印加: ["Inca", "Mapuche", "Tupi", "Muisca"],
  斯巴達: ["Spartans", "Athenians"],
  拜占庭: ["Byzantines", "Romans", "Sicilians"],
  波斯人: ["Persians", "Berber", "Turks", "Saracens"],
  緬甸人: ["Burmese", "Malay", "Khmer"],
  義大利人: ["Italians", "Portuguese", "Spanish"],
  亞美尼亞: ["Armenians", "Georgians"],
  瑪雅: ["Mayans", "Aztecs"],
  瑪利人: ["Malians"],
  衣索比亞: ["Ethiopians"],
  阿氣美妮德: ["Achaemenids"],
  韃靼: ["Tatars"],
};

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

  return filenames.map((filename, i) => {
    const styleName = labelFromFilename(filename);
    return {
      id: `group-${i + 1}`,
      styleName,
      imageSrc: `/images/civs/monastery/${filename}`,
      civs: CIV_GROUPS[styleName] ?? [],
    };
  });
}
