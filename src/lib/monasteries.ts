import fs from "node:fs";
import path from "node:path";

import { civs, resolveCivIcon } from "@/lib/civs";

export type MonasteryCiv = {
  nameEn: string;
  nameZh: string;
  iconSrc: string | null;
};

export type MonasteryGroup = {
  id: string;
  styleName: string;
  imageSrc: string | null;
  /** 共用此修道院模組的文明，資料尚待整理時留空 */
  civs: MonasteryCiv[];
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

// 卡片顯示用的建築風格名稱，依 AoE II Wiki 的 architecture set 分類查證後填入，
// key 對應代表圖片檔名（與 CIV_GROUPS 相同）
const STYLE_DISPLAY_NAMES: Record<string, string> = {
  中國: "東亞建築",
  保加利亞: "東歐建築",
  哥德: "西歐建築",
  契丹: "草原建築",
  印度: "印度建築",
  印加: "南美建築",
  斯巴達: "古希臘建築",
  拜占庭: "拜占庭建築",
  波斯人: "中東建築",
  緬甸人: "東南亞建築",
  義大利人: "南歐建築",
  亞美尼亞: "高加索建築",
  瑪雅: "中美建築",
  瑪利人: "馬利建築",
  衣索比亞: "衣索比亞建築",
  阿氣美妮德: "阿契美尼德建築",
  韃靼: "韃靼建築",
};

const civsByNameEn = new Map(civs.map((civ) => [civ.nameEn, civ]));

function resolveGroupCivs(nameEnList: string[]): MonasteryCiv[] {
  return nameEnList.map((nameEn) => ({
    nameEn,
    nameZh: civsByNameEn.get(nameEn)?.nameZh ?? nameEn,
    iconSrc: resolveCivIcon(nameEn),
  }));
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

  return filenames.map((filename, i) => {
    const key = labelFromFilename(filename);
    return {
      id: `group-${i + 1}`,
      styleName: STYLE_DISPLAY_NAMES[key] ?? key,
      imageSrc: `/images/civs/monastery/${filename}`,
      civs: resolveGroupCivs(CIV_GROUPS[key] ?? []),
    };
  });
}
