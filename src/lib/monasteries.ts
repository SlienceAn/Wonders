import fs from "node:fs";
import path from "node:path";

import { civs, resolveCivIcon } from "@/lib/civs";

export type MonasteryCiv = {
  nameEn: string;
  nameZh: string;
  /** 文章頁的文明列會一起顯示分類（騎兵文明、弓兵文明⋯⋯），總覽的膠囊用不到 */
  civType: string;
  iconSrc: string | null;
};

// 現實原型建築本身的現實科普（跟 description／設計考據分開——那邊講遊戲模型怎麼取材，
// 這裡講建築本身），做法跟 civs.ts 的 castleRealBuildings 同一套：這裡只存查證過的維基
// 條目標題，正文段落跟縮圖在 request／build time 用 fetchWikiArticle 即時打維基百科 API
// 抓，不整篇存進這個檔案。wikiLang 預設中文維基，沒有中文條目的可以標 "en" 改查英文維基。
export type MonasteryRealBuildingRef = {
  nameZh: string;
  nameEn: string;
  wikiTitle: string;
  wikiLang?: "zh" | "en";
};

export type MonasteryGroup = {
  id: string;
  /** 文章頁的網址片段，例如 east-asian → /monasteries/east-asian */
  slug: string;
  styleName: string;
  /** 檔名本身（現實原型建築的英文名，或風格分類的英文標籤），中文名旁做對照用 */
  nameEn: string;
  description: string | null;
  /** 對應的現實原型建築查詢資料；尚未整理的風格為 null */
  realBuilding: MonasteryRealBuildingRef | null;
  /** 遊戲內的修道院模型去背圖 */
  imageSrc: string | null;
  /** 對應的現實建築照片，與遊戲模型並排對照；尚未補齊的風格為 null */
  realImageSrc: string | null;
  /** 共用此修道院模組的文明，資料尚待整理時留空 */
  civs: MonasteryCiv[];
  /** unique：只有單一文明在用、不與其他文明共用；style：多個文明共用同一款地區風格模型 */
  kind: "unique" | "style";
  /** style 才有值（亞洲／歐洲／美洲），用來在側欄清單裡再分一層洲別子群組；unique 一律 null */
  continent: string | null;
};

// 現實原型建築的照片對照（REAL_BUILDINGS／resolveRealImage）還沒有接進版面，
// 先保留不刪，一律標成允許 unused
/* eslint-disable @typescript-eslint/no-unused-vars */
const MONASTERY_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "civs",
  "monastery",
);

// 現實建築對照片：檔名沿用修道院模型圖的 key（中國、哥德、拜占庭⋯⋯），
// 放進資料夾就會自動出現在對照圖位，不需要改版面
const MONASTERY_REAL_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "civs",
  "monastery_real",
);

const REAL_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

function resolveRealImage(key: string): string | null {
  for (const ext of REAL_IMAGE_EXTENSIONS) {
    if (fs.existsSync(path.join(MONASTERY_REAL_DIR, `${key}${ext}`))) {
      return `/images/civs/monastery_real/${key}${ext}`;
    }
  }
  return null;
}
/* eslint-enable @typescript-eslint/no-unused-vars */

// 新一批修道院模型圖，檔名直接是現實原型建築的英文名（例如 KonarkSunTemple.webp），
// 畫質／裁切比舊版 monastery/ 底下的去背圖更好
const MONASTERY_DIR_V2 = path.join(process.cwd(), "public", "images", "monastery");

function labelFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, "");
  return withoutExt.replace(/-Photoroom$/i, "");
}

// 檔名（英文建築名，可能帶空白）轉網址片段：小寫、非英數字元換成連字號
function slugFromLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// 各修道院模組（以舊版中文 key 表示）實際共用該建築模組的文明（nameEn），資料由使用者逐一確認後填入。
// 印度：Indians 是已從遊戲移除的舊文明，civs.ts 已無資料，故不列入；Inca／Berber 修正為
// civs.ts 實際的 nameEn 拼法（Incas／Berbers）
const CIV_GROUPS: Record<string, string[]> = {
  中國: ["Chinese", "Jurchens", "Wu", "Japanese", "Koreans", "Vietnamese", "Wei", "Shu"],
  保加利亞: ["Bulgarians", "Slavs", "Bohemians", "Poles", "Lithuanians", "Magyars"],
  哥德: ["Celts", "Britons", "Burgundians", "Franks", "Goths", "Teutons", "Vikings"],
  契丹: ["Khitans", "Cumans", "Huns", "Mongols"],
  印度: ["Bengalis", "Gurjaras", "Dravidians"],
  印加: ["Incas", "Mapuche", "Tupi", "Muisca"],
  斯巴達: ["Spartans", "Athenians", "Macedonians"],
  拜占庭: ["Byzantines", "Romans", "Sicilians"],
  波斯人: ["Persians", "Berbers", "Turks", "Saracens"],
  緬甸人: ["Burmese", "Malay", "Khmer"],
  義大利人: ["Italians", "Portuguese", "Spanish"],
  亞美尼亞: ["Armenians", "Georgians"],
  瑪雅: ["Mayans", "Aztecs"],
  瑪利人: ["Malians"],
  衣索比亞: ["Ethiopians"],
  阿氣美妮德: ["Achaemenids"],
  韃靼: ["Tatars"],
};

// 舊版中文 key → 現在檔名式風格標籤（STYLE_NAMES_ZH 的 key）對照表，讓上面 CIV_GROUPS／
// STYLE_DESCRIPTIONS 這兩份用舊 key 整理好的資料，能接到新的 getMonasteryGroups() 清單上
const OLD_KEY_TO_LABEL: Record<string, string> = {
  中國: "ToriiAndBonsho",
  保加利亞: "PiatnytskaChurch",
  哥德: "GelatiMonastery",
  契丹: "Ovoo",
  印度: "KonarkSunTemple",
  印加: "Inca",
  斯巴達: "Sparta",
  拜占庭: "HosiosLoukas",
  波斯人: "MiddleEastern",
  緬甸人: "Bayon",
  義大利人: "SantaMariaNovella",
  亞美尼亞: "FortifiedChurch",
  瑪雅: "PalenqueSunTemple",
  瑪利人: "Larabanga Mosque",
  衣索比亞: "Church of SaintGeorge",
  阿氣美妮德: "Achaemenid",
  韃靼: "Bibi-KhanymMosque",
};

// 建築風格的真實考據，翻譯整理自 AoE II Wiki「Monastery」條目，
// key 為舊版中文 key，透過 OLD_KEY_TO_LABEL 接到新的檔名式標籤
const STYLE_DESCRIPTIONS: Record<string, string> = {
  中國: "通用日式神社造型，融合神道鳥居與佛寺梵鐘元素；東亞建築組中僅蒙古、契丹不適用此風格。",
  保加利亞: "決定版版本以莫斯科安德羅尼科夫修道院的救世主主教座堂為原型。",
  哥德: "哥德式風格，近似英國的熙篤會修道院，如阿伯康威（Aberconwy）、梅德門翰（Medmenham）與噴泉修道院（Fountains Abbey）。",
  契丹: "以蒙古地區傳統石堆「敖包」為原型，更新前原本是神龕建築的造型。",
  印度: "以印度奧里薩邦科納拉克太陽神廟（Konark Sun Temple）為原型：這座13世紀中葉由東恆伽王朝納羅辛哈提婆一世興建的神廟供奉太陽神蘇利耶，整座建築被設計成祂的座車，基座兩側嵌有24個巨型石輪、前方由石馬牽引。這款修道院取材自「羯陵伽建築」（Kalinga architecture）——羯陵伽是奧里薩地區的古代王國，並未以獨立文明的身分登場於遊戲中，修道院模型也因此成為南亞建築組裡少數點名對應單一具名真實建築的例外。",
  印加: "格局近似秘魯馬丘比丘的太陽神廟。",
  斯巴達: "假周柱式的古典希臘神廟，採愛奧尼柱式與回紋飾帶；屋角的勝利女神尼刻雕像、彩繪山牆與外側的女神崇拜像取自初代《世紀帝國》的希臘、羅馬建築。編年史系列文明的這座建築在遊戲中名為「神廟」（Temple）而非修道院。",
  拜占庭: "自 update 141935 起拜占庭、羅馬與西西里改用新模型，一般認為以希臘的奧西奧斯·魯卡斯修道院（Hosios Loukas）為原型；亞美尼亞與喬治亞若透過情境編輯器取得修道院也是這一款。",
  波斯人: "晚期埃及馬木路克風格：圓頂近似開羅的蓋特貝清真寺，伊萬式門廊取自阿拔斯王朝的穆斯坦綏里耶學院，門扉仿巴格達阿拔斯宮的米哈拉布壁龕，宣禮塔則見於中亞的帖木兒式清真寺。",
  緬甸人: "巴戎寺式「四面佛」高塔，搭配吳哥通王城城門的大象雕像。",
  義大利人: "早期文藝復興風格，以佛羅倫斯新聖母教堂為原型。",
  亞美尼亞: "亞美尼亞與喬治亞用「要塞教堂」（Fortified Church）取代修道院，兼具宗教與防禦功能。造型一般認為取自喬治亞的阿納努里要塞（Ananuri），或伊朗境內的亞美尼亞聖斯泰潘諾斯修道院（Saint Stepanos Monastery）。",
  瑪雅: "矮金字塔造型，近似墨西哥帕倫克的太陽神廟。",
  瑪利人: "以迦納的拉拉班加清真寺（Larabanga Mosque）為原型。",
  衣索比亞: "以衣索比亞拉利貝拉的聖喬治教堂為原型，鑿於岩石中的獨有造型。",
  阿氣美妮德: "祆教的拜火神廟，裝飾取自巴比倫的伊什塔爾城門，搭配阿契美尼德式列柱、門楣上方的法拉瓦哈（Faravahar）浮雕，以及取自初代《世紀帝國》情境編輯器的亞述式拉瑪蘇人首翼牛像。編年史系列文明的這座建築在遊戲中名為「神廟」（Temple）。",
  韃靼: "清真寺造型：入口近似赫拉特大清真寺與撒馬爾罕比比哈努姆清真寺等帖木兒式建築，宣禮塔則近似布哈拉的卡揚宣禮塔（Po-i-Kalyan）。",
};

// 各風格對應的現實原型建築查詢資料：key 為舊版中文 key，透過 OLD_KEY_TO_LABEL 接到新的
// 檔名式標籤。正文段落跟縮圖在頁面 request／build time 即時打維基 API 抓，資料尚待逐一
// 查證補齊，目前只有南亞（科納拉克太陽神廟）這一筆
const REAL_BUILDING_REFS: Record<string, MonasteryRealBuildingRef> = {
  印度: {
    nameZh: "科納克太陽神廟",
    nameEn: "Konark Sun Temple",
    wikiTitle: "科納克太陽神廟",
  },
};

const civsByNameEn = new Map(civs.map((civ) => [civ.nameEn, civ]));

async function resolveGroupCivs(nameEnList: string[]): Promise<MonasteryCiv[]> {
  return Promise.all(
    nameEnList.map(async (nameEn) => ({
      nameEn,
      nameZh: civsByNameEn.get(nameEn)?.nameZh ?? nameEn,
      civType: civsByNameEn.get(nameEn)?.civType ?? "",
      iconSrc: await resolveCivIcon(nameEn),
    })),
  );
}

// 中文名稱對照表，key 為檔名（labelFromFilename 的結果，也就是現實原型建築的英文名，
// 或風格分類的英文標籤）。統一改用地區名：多個文明共用同一款模型的，標地區名（如「東亞」）；
// 只有單一文明在用、不與其他文明共用的，直接標文明名（如「韃靼」）。查證依據為 AoE II Wiki
// 「Monastery」條目的 Design → Architecture sets／Civilizations 兩段（update 141935 後的
// 最新版本），並與 src/lib/civs.ts 各文明的 architecture／region 欄位交叉核對。
const STYLE_NAMES_ZH: Record<string, string> = {
  Achaemenid: "阿契美尼德",
  Bayon: "東南亞",
  "Bibi-KhanymMosque": "韃靼",
  "Church of SaintGeorge": "衣索比亞",
  FortifiedChurch: "高加索",
  GelatiMonastery: "中歐",
  HosiosLoukas: "東地中海",
  Inca: "南美洲",
  KonarkSunTemple: "南亞",
  "Larabanga Mosque": "馬利",
  MiddleEastern: "中東",
  Ovoo: "游牧民族",
  PalenqueSunTemple: "中美洲",
  PiatnytskaChurch: "東歐",
  SantaMariaNovella: "西地中海",
  Sparta: "古希臘",
  ToriiAndBonsho: "東亞",
};

// 只有單一文明在用、不跟其他文明共用模型的四款（韃靼／衣索比亞／馬利／阿契美尼德）；
// 沒列在這裡的一律視為多文明共用的地區風格（style）
const STYLE_KIND: Record<string, "unique"> = {
  Achaemenid: "unique",
  "Bibi-KhanymMosque": "unique",
  "Church of SaintGeorge": "unique",
  "Larabanga Mosque": "unique",
};

// 「地區風格」（非文明專屬）13 筆再依洲別分組，只有這 13 筆才有值；文明專屬的 4 筆不分洲別。
// 中東只有一筆，先併進「亞洲」，沒有獨立成一組
const STYLE_CONTINENT: Record<string, string> = {
  Bayon: "亞洲",
  KonarkSunTemple: "亞洲",
  ToriiAndBonsho: "亞洲",
  Ovoo: "亞洲",
  MiddleEastern: "亞洲",
  FortifiedChurch: "歐洲",
  GelatiMonastery: "歐洲",
  HosiosLoukas: "歐洲",
  PiatnytskaChurch: "歐洲",
  SantaMariaNovella: "歐洲",
  Sparta: "歐洲",
  Inca: "美洲",
  PalenqueSunTemple: "美洲",
};

// label（檔名）→ 舊版中文 key 的反查表，取 OLD_KEY_TO_LABEL 的鏡射
const LABEL_TO_OLD_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(OLD_KEY_TO_LABEL).map(([oldKey, label]) => [label, oldKey]),
);

// 讀取 public/images/monastery/ 底下的所有圖片，動態組成模組清單。styleName 用上面查證過
// 的中文名，nameEn 保留檔名本身供對照；設計考據（STYLE_DESCRIPTIONS）與共用文明
// （CIV_GROUPS）透過 LABEL_TO_OLD_KEY 接上舊版整理好的資料，現實原型建築照片還沒有版位，
// 先留空。
export async function getMonasteryGroups(): Promise<MonasteryGroup[]> {
  let filenames: string[] = [];
  try {
    filenames = fs
      .readdirSync(MONASTERY_DIR_V2)
      .filter((name) => /\.(png|jpe?g|webp)$/i.test(name))
      .sort((a, b) => a.localeCompare(b, "en"));
  } catch {
    return [];
  }

  // 文明專屬排在最前面、地區風格接在後面；地區風格再依洲別排序（亞洲→歐洲→美洲）。
  // 同一個洲別底下依 UIUX 排序慣例排：先比字數（短的在前，清單視覺上由齊到不齊，
  // 符合格式塔心理學的相似性原則），字數相同再比首字（繁中排序，等同字典／通訊錄的
  // 排法，順序才是穩定、可預期的，不是隨檔名剛好排到哪裡）
  const CONTINENT_ORDER = ["亞洲", "歐洲", "美洲"];
  function compareStyleName(a: string, b: string): number {
    if (a.length !== b.length) return a.length - b.length;
    return a.localeCompare(b, "zh-Hant");
  }
  const ordered = [...filenames].sort((a, b) => {
    const labelA = labelFromFilename(a);
    const labelB = labelFromFilename(b);
    const kindA = STYLE_KIND[labelA] ?? "style";
    const kindB = STYLE_KIND[labelB] ?? "style";
    if (kindA !== kindB) return kindA === "unique" ? -1 : 1;
    const continentA = CONTINENT_ORDER.indexOf(STYLE_CONTINENT[labelA] ?? "");
    const continentB = CONTINENT_ORDER.indexOf(STYLE_CONTINENT[labelB] ?? "");
    if (continentA !== continentB) return continentA - continentB;
    if (kindA === "unique") return 0; // 文明專屬清單順序不動，維持既有排法
    return compareStyleName(
      STYLE_NAMES_ZH[labelA] ?? labelA,
      STYLE_NAMES_ZH[labelB] ?? labelB,
    );
  });

  return Promise.all(
    ordered.map(async (filename, i) => {
      const label = labelFromFilename(filename);
      const oldKey = LABEL_TO_OLD_KEY[label];
      return {
        id: `group-${i + 1}`,
        slug: slugFromLabel(label),
        styleName: STYLE_NAMES_ZH[label] ?? label,
        nameEn: label,
        kind: STYLE_KIND[label] ?? "style",
        continent: STYLE_CONTINENT[label] ?? null,
        description: oldKey ? (STYLE_DESCRIPTIONS[oldKey] ?? null) : null,
        imageSrc: `/images/monastery/${filename}`,
        realImageSrc: null,
        realBuilding: oldKey ? (REAL_BUILDING_REFS[oldKey] ?? null) : null,
        civs: oldKey ? await resolveGroupCivs(CIV_GROUPS[oldKey] ?? []) : [],
      };
    }),
  );
}

/** 文章頁用：依總覽的排序找出某一篇，順便給出前後篇與它在序列中的位置 */
export async function getMonasteryArticle(slug: string): Promise<{
  group: MonasteryGroup;
  index: number;
  total: number;
  prev: MonasteryGroup;
  next: MonasteryGroup;
} | null> {
  const groups = await getMonasteryGroups();
  const index = groups.findIndex((group) => group.slug === slug);
  if (index < 0) return null;
  // 前後篇環狀相接：17 篇是一個封閉的集合，走到最後一篇還能繼續翻回第一篇，
  // 不會有「這裡沒有下一篇了」的死路
  return {
    group: groups[index],
    index,
    total: groups.length,
    prev: groups[(index - 1 + groups.length) % groups.length],
    next: groups[(index + 1) % groups.length],
  };
}
