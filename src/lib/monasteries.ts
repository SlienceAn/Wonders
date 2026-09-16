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

export type MonasteryRealBuilding = {
  /** 現實建築的名稱（中／英），也用來當對照圖位的圖說 */
  name: string;
  /** 這座建築本身的科普，接在修道院設計考據之後 */
  note: string;
};

export type MonasteryGroup = {
  id: string;
  /** 文章頁的網址片段，例如 east-asian → /monasteries/east-asian */
  slug: string;
  styleName: string;
  /** 檔名本身（現實原型建築的英文名，或風格分類的英文標籤），中文名旁做對照用 */
  nameEn: string;
  description: string | null;
  /** 對應的現實原型建築；尚未整理的風格為 null */
  realBuilding: MonasteryRealBuilding | null;
  /** 遊戲內的修道院模型去背圖 */
  imageSrc: string | null;
  /** 對應的現實建築照片，與遊戲模型並排對照；尚未補齊的風格為 null */
  realImageSrc: string | null;
  /** 共用此修道院模組的文明，資料尚待整理時留空 */
  civs: MonasteryCiv[];
  /** unique：只有單一文明在用、不與其他文明共用；style：多個文明共用同一款地區風格模型 */
  kind: "unique" | "style";
};

// 以下到 civsByNameEn 這段都是舊版（中文 key）資料，對照表確認前先保留不刪，
// 目前 getMonasteryGroups 還沒接回來，故一律標成允許 unused
/* eslint-disable @typescript-eslint/no-unused-vars */
const MONASTERY_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "civs",
  "monastery",
);

// 新一批修道院模型圖，檔名直接是現實原型建築的英文名（例如 KonarkSunTemple.webp），
// 畫質／裁切比舊版 monastery/ 底下的去背圖更好。檔名跟現有的中文風格 key
// （STYLE_DISPLAY_NAMES 等字典）還沒有確認過的對照表，先以檔名本身列出每一篇，
// 設計考據／現實原型建築／共用文明都留空，等對照表確認後再接上舊字典。
const MONASTERY_DIR_V2 = path.join(process.cwd(), "public", "images", "monastery");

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

// 各修道院模組（以代表圖片檔名為 key）實際共用該建築模組的文明（nameEn），資料由使用者逐一確認後填入
const CIV_GROUPS: Record<string, string[]> = {
  中國: ["Chinese", "Jurchens", "Wu", "Japanese", "Koreans", "Vietnamese", "Wei", "Shu"],
  保加利亞: ["Bulgarians", "Slavs", "Bohemians", "Poles", "Lithuanians", "Magyars"],
  哥德: ["Celts", "Britons", "Burgundians", "Franks", "Goths", "Teutons", "Vikings"],
  契丹: ["Khitans", "Cumans", "Huns", "Mongols"],
  印度: ["Indians", "Bengalis", "Gurjaras", "Dravidians"],
  印加: ["Inca", "Mapuche", "Tupi", "Muisca"],
  斯巴達: ["Spartans", "Athenians", "Macedonians"],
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

// 文章頁的網址片段。手寫而不是從中文名轉：中文轉出來的 slug 不是一串 unicode escape
// 就是要另外裝套件，而且風格名之後若微調（「東亞建築」改成「東亞風格」）網址就會跟著變，
// 舊連結全部失效。寫死一份對照表，名稱怎麼改網址都不動。
const STYLE_SLUGS: Record<string, string> = {
  中國: "east-asian",
  保加利亞: "east-european",
  哥德: "west-european",
  契丹: "steppe",
  印度: "indian",
  印加: "south-american",
  斯巴達: "hellenic",
  拜占庭: "byzantine",
  波斯人: "middle-eastern",
  緬甸人: "southeast-asian",
  義大利人: "south-european",
  亞美尼亞: "caucasian",
  瑪雅: "mesoamerican",
  瑪利人: "malian",
  衣索比亞: "ethiopian",
  阿氣美妮德: "achaemenid",
  韃靼: "tatar",
};

// 建築風格的真實考據，翻譯整理自 AoE II Wiki「Monastery」條目，
// key 對應代表圖片檔名（與 CIV_GROUPS、STYLE_DISPLAY_NAMES 相同）
const STYLE_DESCRIPTIONS: Record<string, string> = {
  中國: "通用日式神社造型，融合神道鳥居與佛寺梵鐘元素；東亞建築組中僅蒙古、契丹不適用此風格。",
  保加利亞: "決定版版本以莫斯科安德羅尼科夫修道院的救世主主教座堂為原型。",
  哥德: "哥德式風格，近似英國的熙篤會修道院，如阿伯康威（Aberconwy）、梅德門翰（Medmenham）與噴泉修道院（Fountains Abbey）。",
  契丹: "以蒙古地區傳統石堆「敖包」為原型，更新前原本是神龕建築的造型。",
  印度: "以印度科納拉克太陽神廟（Konark Sun Temple）為原型。",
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

// 各風格對應的現實原型建築：名稱用在對照圖位的圖說，說明則是這座建築本身的科普
// （跟 STYLE_DESCRIPTIONS 分開——那一欄講的是遊戲模型怎麼取材，這一欄講的是建築本身）。
// key 對應代表圖片檔名，與 CIV_GROUPS、STYLE_DISPLAY_NAMES 相同。
const REAL_BUILDINGS: Record<string, MonasteryRealBuilding> = {
  印度: {
    name: "科納拉克太陽神廟 Konark Sun Temple",
    note: "位於印度奧里薩邦（Odisha）海濱的科納拉克，由東恆伽王朝的納羅辛哈提婆一世於13世紀中葉興建，供奉太陽神蘇利耶。整座神廟被設計成蘇利耶的戰車：基座兩側嵌有24個直徑近三公尺的巨型石輪，前方由七匹石馬牽引，輪上的輻條與輪緣刻度還能當日晷判讀時辰。主殿的高塔早已崩塌，如今矗立的是前方的集會堂（jagamohana）；因外牆石材呈深色、又長年是航海者辨位的地標，歐洲水手稱它為「黑塔」（Black Pagoda）。1984年列入UNESCO世界文化遺產。",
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
/* eslint-enable @typescript-eslint/no-unused-vars */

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

// 讀取 public/images/monastery/ 底下的所有圖片，動態組成模組清單。styleName 用上面查證過
// 的中文名，nameEn 保留檔名本身供對照；設計考據／現實原型建築／共用文明的對照表還沒確認，
// 先留空，不用猜的。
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

  // 文明專屬排在最前面、地區風格接在後面；sort 穩定排序，同一組內仍維持原本的檔名字母序
  const ordered = [...filenames].sort((a, b) => {
    const kindA = STYLE_KIND[labelFromFilename(a)] ?? "style";
    const kindB = STYLE_KIND[labelFromFilename(b)] ?? "style";
    if (kindA === kindB) return 0;
    return kindA === "unique" ? -1 : 1;
  });

  return ordered.map((filename, i) => {
    const label = labelFromFilename(filename);
    return {
      id: `group-${i + 1}`,
      slug: slugFromLabel(label),
      styleName: STYLE_NAMES_ZH[label] ?? label,
      nameEn: label,
      kind: STYLE_KIND[label] ?? "style",
      description: null,
      imageSrc: `/images/monastery/${filename}`,
      realImageSrc: null,
      realBuilding: null,
      civs: [],
    };
  });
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
