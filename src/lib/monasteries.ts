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
  description: string | null;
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

// 建築風格的真實考據，翻譯整理自 AoE II Wiki「Monastery」條目，
// key 對應代表圖片檔名（與 CIV_GROUPS、STYLE_DISPLAY_NAMES 相同）
const STYLE_DESCRIPTIONS: Record<string, string> = {
  中國: "通用日式神社造型，融合神道鳥居與佛寺梵鐘元素；東亞建築組中僅蒙古、契丹不適用此風格。",
  保加利亞: "決定版版本以莫斯科安德羅尼科夫修道院的救世主主教座堂為原型。",
  哥德: "哥德式風格，近似英國熙篤會修道院，如噴泉修道院（Fountains Abbey）。",
  契丹: "以蒙古地區傳統石堆「敖包」為原型，更新前原本是神龕建築的造型。",
  印度: "以印度科納拉克太陽神廟（Konark Sun Temple）為原型。",
  印加: "格局近似秘魯馬丘比丘的太陽神廟。",
  斯巴達: "「編年史」系列文明的獨立美術設計，暫無官方考據來源記載。",
  拜占庭: "近年更新後改用新模型，推測以希臘奧西奧斯·魯卡斯修道院為原型。",
  波斯人: "融合馬木路克式圓頂、阿拔斯經學院式拱門與帖木兒式宣禮塔。",
  緬甸人: "巴戎寺式「四面佛」高塔，搭配吳哥通王城城門的大象雕像。",
  義大利人: "早期文藝復興風格，以佛羅倫斯新聖母教堂為原型。",
  亞美尼亞: "外觀近似喬治亞的蓋拉季修道院（Gelati Monastery）。",
  瑪雅: "矮金字塔造型，近似墨西哥帕倫克的太陽神廟。",
  瑪利人: "以迦納的拉拉班加清真寺（Larabanga Mosque）為原型。",
  衣索比亞: "以衣索比亞拉利貝拉的聖喬治教堂為原型，鑿於岩石中的獨有造型。",
  阿氣美妮德: "「編年史」系列文明的獨立美術設計，暫無官方考據來源記載。",
  韃靼: "清真寺造型，宣禮塔近似布哈拉的卡揚宣禮塔（Po-i-Kalyan）。",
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

  const groups = filenames.map((filename, i) => {
    const key = labelFromFilename(filename);
    return {
      id: `group-${i + 1}`,
      styleName: STYLE_DISPLAY_NAMES[key] ?? key,
      description: STYLE_DESCRIPTIONS[key] ?? null,
      imageSrc: `/images/civs/monastery/${filename}`,
      civs: resolveGroupCivs(CIV_GROUPS[key] ?? []),
    };
  });

  // 依共用文明數量由多到少排序，讓總覽頁能直接依此份量呈現
  return groups.sort((a, b) => b.civs.length - a.civs.length);
}
