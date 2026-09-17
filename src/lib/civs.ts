import fs from "node:fs";
import path from "node:path";
import { slugify, CONTINENTS, getCivContinent } from "@/lib/civMeta";
import type { Continent } from "@/lib/civMeta";
import { applyCivOverrides } from "@/lib/civOverrides";
import type { WikiLang } from "@/lib/wikipedia";

export { slugify, CONTINENTS, getCivContinent };
export type { Continent };

// 圖片改回讀本地 public/images/civs/<slug>/<分類>/<slug>.<副檔名>，每個文明一個資料夾，
// 底下依用途分 castle／emblem／icon／wonders 等子資料夾（見 public/images/civs/README.md）。
const CIVS_IMAGE_DIR = path.join(process.cwd(), "public", "images", "civs");
const IMAGE_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];

// folder 是相對 CIVS_IMAGE_DIR 的資料夾路徑（例如 `${slug}/castle`），filename 不含副檔名；
// 依序試副檔名，資料夾／檔案還沒補齊時回傳 null，讓版面顯示佔位框而不是報錯。
function findImage(folder: string, filename: string): string | null {
  for (const ext of IMAGE_EXTENSIONS) {
    if (fs.existsSync(path.join(CIVS_IMAGE_DIR, folder, `${filename}${ext}`))) {
      return `/images/civs/${folder}/${filename}${ext}`;
    }
  }
  return null;
}

// 奇觀建築照片，只在詳細頁使用
export async function resolveCivImage(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/wonders`, slug);
}

// 文明圖示，首頁卡片用
export async function resolveCivIcon(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/icon`, slug);
}

// 城堡建築照片，詳細頁的奇觀／城堡切換用
export async function resolveCivCastle(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/castle`, slug);
}

// 官方遊戲預覽畫面，跟城堡渲染圖（resolveCivCastle）是兩份不同的圖，資料尚待逐一補齊
export async function resolveCivOfficialPreview(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/official_preview`, slug);
}

// 文明紋章圖示，詳細頁背景用
export async function resolveCivWatermark(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/emblem`, slug);
}

// 現存奇觀的實際照片，詳細頁地圖旁使用；real_wonders 資料夾尚未補齊，目前一律回傳 null
export async function resolveCivRealWonderPhoto(nameEn: string): Promise<string | null> {
  const slug = slugify(nameEn);
  return findImage(`${slug}/real_wonders`, slug);
}

// 城堡考究的真實原型建築照片，順序對應 castlePrototypeNames：
// 第 n 張找 <slug>-n；第一張另外接受沒有序號的 <slug>。找不到的位置回傳 null，讓版面能在
// 同一個位置放佔位框，而不是整個往前擠。castle_prototype 資料夾尚未補齊，目前一律回傳 null。
export async function resolveCivCastlePrototypes(nameEn: string, count: number): Promise<(string | null)[]> {
  const slug = slugify(nameEn);
  const folder = `${slug}/castle_prototype`;
  const find = (base: string): string | null => findImage(folder, base);
  return Array.from({ length: Math.max(count, 1) }, (_, i) =>
    find(`${slug}-${i + 1}`) ?? (i === 0 ? find(slug) : null),
  ).slice(0, count);
}

// 獨特單位圖示，遊戲資訊頁「獨特單位」小節用，沒有圖片時退回 🏹 表情符號。部分文明有
// 兩個獨有單位（見 uniqueUnitDetails），各自一張圖：第 n 個單位找 <slug>-n；第一個單位
// 另外接受沒有序號的 <slug>。unique_unit 資料夾尚未補齊，目前一律回傳 null。
export async function resolveCivUniqueUnit(nameEn: string, count: number): Promise<(string | null)[]> {
  const slug = slugify(nameEn);
  const folder = `${slug}/unique_unit`;
  const find = (base: string): string | null => findImage(folder, base);
  return Array.from({ length: Math.max(count, 1) }, (_, i) =>
    find(`${slug}-${i + 1}`) ?? (i === 0 ? find(slug) : null),
  ).slice(0, count);
}

export type Civ = {
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  region: string;
  architecture: string;
  expansion: string;
  /** 編年史系列（Chronicles）文明：規則跟正篇不同（例如城堡改叫「堡壘」），首頁卡片與
   * 文明詳細頁標題旁會加一枚「編年史」標籤區隔。不能靠 expansion 文字判斷是否為編年史——
   * 馬其頓人 expansion 寫的是「羅馬再起」而非「編年史」，得逐一手動標記 */
  isChronicles?: boolean;
  uniqueUnit: string;
  uniqueTechs?: string;
  desc: string;
  iconTrivia?: string;
  /** 城堡建築考究：這個文明專屬城堡的真實參考原型。自 update 141935（2025 年 4 月）起城堡模型改為
   * 一文明一款、不再依建築風格共用，因此本欄逐文明各自填寫，資料尚待逐一查證補齊 */
  castleReference?: string;
  /** 城堡原型建築的短名稱（中／英），可填多筆。遊戲資訊頁「城堡」標題括號裡：一筆時直接顯示名稱，
   * 多筆時顯示「N 處建築」以維持標題長度；下方「原型建築」區塊則逐列列出全部。取材來源本身並非
   * 特定建築時（泛型造型、或取自他作的模型）留空即可 */
  castlePrototypeNames?: string[];
  /** 城堡考據的出處連結（AoE II Wiki 的 Castle → Design 表），選填；有填才在考究頁尾顯示「來源」 */
  castleSource?: string;
  /** 城堡原型建築本身的現實科普（跟 castleReference 分開——castleReference 講遊戲怎麼把它改造成
   * 城堡，這裡講建築本身）。陣列是因為部分文明的城堡原型不只一座、無法確定單一原型（如蒙古），
   * 每一座都各自寫一篇完整介紹，正文用分隔線隔開依序顯示，只有一座時看起來跟單篇一樣。
   * 這裡只存查證過的維基條目標題，正文段落跟縮圖在 request／build time 用 fetchWikiArticle
   * 即時打維基百科 API 抓，不整篇存進這個檔案——條目一多，手動謄寫維護的 JSON 會越滾越大，而且
   * 維基條目更新了這裡也不會自動跟著換。nameZh／nameEn 是正文標題顯示用的名稱，不一定等於
   * wikiTitle（wikiTitle 只用來查條目）。wikiLang 預設中文維基；中文維基沒有條目、只有其他
   * 語言版本的建築（如保加利亞的巴巴維達城堡只有英文、馬扎爾的沙爾瓦爾城堡只有匈牙利文）
   * 改標對應語言，正文段落就會直接顯示該語言原文，不是自動翻譯。
   * 資料尚待逐一查證補齊，目前只有馬來、蒙古、中國、保加利亞這幾筆 */
  castleRealBuildings?: {
    nameZh: string;
    nameEn: string;
    wikiTitle: string;
    wikiLang?: WikiLang;
  }[];
  /** 文明對應的真實歷史帝國／王朝，遊戲資訊頁「文明原型」小節用；單一文明可能對應多個政權（如孟加拉、緬甸），
   * 依時間先後排列，每個政權各自帶自己的說明（note），不再共用一段整合文字——讀者看完
   * 名稱／年代能直接接著讀該政權的說明，不用回頭比對一整段文字裡哪句在講哪個政權 */
  historicalBasis?: { nameZh: string; nameEn: string; period: string; note: string }[];
  /** UI 圖示（卡片背景浮水印，ui_icon 資料夾）取材自哪個真實圖案，跟一般文明圖徽（icons 資料夾）是不同的兩張圖，資料尚待逐一查證補齊 */
  watermarkTrivia?: string;
  /** 遊戲資訊頁的獨特單位詳細卡（圖示＋名稱＋效果說明），陣列是因為部分文明有兩個獨特單位（如中國的連弩兵、龍舟），沒有這筆資料時退回顯示 uniqueUnit 純文字，資料尚待逐一查證補齊 */
  uniqueUnitDetails?: UniqueEntry[];
  /** 遊戲資訊頁的獨特科技詳細卡（圖示＋名稱＋效果說明），沒有這筆資料時退回顯示 uniqueTechs 純文字，資料尚待逐一查證補齊 */
  uniqueTechDetails?: UniqueEntry[];
  /** 文明加成條列，每則一句話，重點字用 **粗體** 語法標記；沒有資料時遊戲資訊頁不顯示這段，資料尚待逐一查證補齊 */
  civBonuses?: string[];
  /** 團隊加成，同樣可用 **粗體** 語法標記重點字；沒有資料時遊戲資訊頁不顯示這段，資料尚待逐一查證補齊 */
  teamBonus?: string;
};

export type UniqueEntry = {
  name: string;
  /** 沒有把握英文名稱正確時留空，不要用未經查證的英文名稱猜測填入 */
  nameEn?: string;
  effect: string;
  /** 名稱本身的歷史／文化考據（不是遊戲效果），有資料時遊戲資訊頁會在名稱旁加一個可點擊的
   * 「i」按鈕、點開彈窗顯示；目前只有少數獨特科技補齊，資料尚待逐一查證 */
  note?: string;
};

// 原始資料——後台編輯過的欄位一律不動這份，只疊在讀取端（見下面 export const civs）。
// getRawCivByNameEn 給後台用來算「這個欄位跟原始值比起來改過了嗎」。
const CIVS_DATA: Civ[] = [
  {
    icon: "🏰",
    nameZh: "法蘭克人",
    nameEn: "Franks",
    civType: "騎兵文明",
    region: "西歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "投斧兵（Throwing Axeman）",
    uniqueTechs: "鬍鬚戰斧（Bearded Axe）、騎士精神（Chivalry）",
    desc: "以卡洛林王朝與中世紀法蘭西為原型，農場升級全部免費，騎乘單位額外獲得20%生命值，獨有單位投斧兵能在遠距離投擲戰斧。",
    historicalBasis: [
      {
        nameZh: "加洛林帝國",
        nameEn: "Carolingian Empire",
        period: "800–888 年（查理曼稱帝起）",
        note: "文明以加洛林帝國為核心原型——查理曼於 800 年由教宗加冕為羅馬人的皇帝，一手統一了西歐大部分地區。",
      },
      {
        nameZh: "中世紀法蘭西王國",
        nameEn: "Medieval Kingdom of France",
        period: "10 世紀起",
        note: "查理曼帝國分裂後延續發展而成，是文明代表時間跨度的後半段。",
      },
    ],
    iconTrivia:
      "決定版中法蘭克的文明圖徽取材自鳶尾花紋章，這個圖案曾被卡佩王朝及其分支家族用於自家紋章之中。",
    watermarkTrivia:
      "決定版中法蘭克的文明紋章取自「富爾達加洛林十字」（Fulda Carolingian Cross），源於加洛林王朝時期富爾達修道院的十字紋樣；決定版推出前，此處原本是一頂王冠搭配交叉雙劍與垂旗的圖案。",
    castleReference:
      "法蘭克的專屬城堡取材自法國羅亞爾河谷的城堡群，其中以香波爾城堡（Château de Chambord）最為顯著，另含肖蒙（Chaumont）、干塞（Ussé）與敘利（Sully-sur-Loire）等城堡的元素；香波爾城堡由法王法蘭索瓦一世於1519年起興建，是法國文藝復興建築的代表作。",
    castlePrototypeNames: [
      "香波爾城堡 Château de Chambord",
      "肖蒙城堡 Château de Chaumont",
      "干塞城堡 Château d'Ussé",
      "敘利城堡 Château de Sully-sur-Loire",
    ],
    uniqueUnitDetails: [{ name: "擲斧兵", nameEn: "Throwing Axeman", effect: "步兵", note: "「擲斧兵」對應的兵器是法蘭克人（Franks）代表性的投擲斧「法蘭西斯卡」(Francisca)。中世紀傳說常說法蘭克人因慣用此斧而得名，但據語言學考證，其實方向相反：法蘭克人之名本意近於「長矛」，「法蘭西斯卡」其實是後來以「法蘭克式（的）」來命名的武器。戰場上法蘭克戰士會隨身攜帶數把投擲斧，先以投擲擾亂敵陣、削弱輕裝敵軍士氣，再與敵近身以劍肉搏，斧頭也常用於拆毀防禦工事。遊戲中擲斧兵能在遠距離造成近戰傷害的設計，正呼應了這種「先擲後砍」的戰術。" }],
    uniqueTechDetails: [
      {
        name: "倒鉤斧",
        nameEn: "Bearded Axe",
        effect: "擲斧兵射程 +2",
        note: "「倒鉤斧」(Bearded Axe)之名源自其刀刃下緣加長、遠超出與斧柄連接處的造型；根據維基記載，這是法蘭克人（Franks）擲斧「法蘭西斯卡」(Francisca)——正是法蘭克人名稱由來的武器——的進一步發展型態，兼具投擲與近戰用途。法蘭克戰士在發展出騎兵戰術前慣以密集隊形接敵，會先以投擲斧擾亂敵陣、卡住敵方盾牌造成混亂，再近身以斧劍肉搏。",
      },
      {
        name: "騎士精神",
        nameEn: "Chivalry",
        effect: "馬廄工作速度 +40%",
        note: "「騎士精神」(Chivalry)一詞源自古法語「chevalerie」，字面意為「騎馬武力」，其理念可追溯至加洛林帝國（Carolingian Empire）時期對騎兵的理想化推崇，尤見於法蘭克統治者查理曼（Charlemagne）麾下的騎馬士兵之間。中世紀文學如圍繞查理曼與其「聖騎士」（Paladins）的「法蘭西素材」，以及以亞瑟王傳說為核心的「不列顛素材」，進一步將這套理想通俗化並與騎士道德規範連結。",
      },
    ],
    civBonuses: [
      "漿果採集者工作速度 +15%",
      "磨坊科技免費",
      "封建時代開始騎馬單位生命值 +20%",
      "城堡/帝王時代城堡費用 -15/25%",
    ],
    teamBonus: "騎士系視野 +2",
  },
  {
    icon: "🏯",
    nameZh: "中國人",
    nameEn: "Chinese",
    civType: "弓兵及火藥文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "諸葛弩（Chu Ko Nu）",
    uniqueTechs: "長城（Great Wall）、火箭術（Rocketry）",
    desc: "開局多3名村民但初始資源較少，科技花費隨時代遞減，獨有單位諸葛弩可連續射出多支箭矢，火力驚人。",
    historicalBasis: [
      { nameZh: "宋金戰爭時期（宋朝與金朝對峙）", nameEn: "Song–Jin wars era", period: "1125–1234 年", note: "文明整體代表中華帝國，但《決定版》後期更新（141935 版）將主題重心調整為「宋金戰爭」時期—— 強調火藥武器在這段時期的早期發展與軍事應用，例如獨有單位「霹靂車（Rocket Cart）」、「火槍兵（Fire Lancer）」與戰船「樓船（Lou Chuan）」，皆取材自宋、金雙方在戰爭中率先大規模運用火藥兵器（火藥彈、火槍、火箭）的史實，這也是世界史上最早於兩軍對戰中同時出現火藥武器的戰爭之一。" },
    ],
    iconTrivia:
      "決定版中中國人的文明圖徽取材自傳統的「中國結」紋樣，這種手工繩結工藝在中華文化中歷史悠久，常被視為吉祥團圓的象徵；巧合的是，同樣的圖案也被中國電信業者「中國聯通」用作企業標誌，因此在玩家間常被戲稱為「聯通」。",
    watermarkTrivia:
      "決定版中中國人的文明紋章圖案為一條中國龍，龍在中國傳統文化中象徵「天命」，自古被視為皇帝統治正當性的表徵。",
    castleReference:
      "中國的專屬城堡是以萬里長城（Great Wall of China）為原型，取其磚砌城牆、垛口與城樓的形制；長城歷代皆有修築，現存最完整的磚石段落多為明代所建。",
    castlePrototypeNames: ["萬里長城 Great Wall of China"],
    castleRealBuildings: [
      {
        nameZh: "萬里長城",
        nameEn: "Great Wall of China",
        wikiTitle: "長城",
      },
    ],
    uniqueUnitDetails: [
      { name: "連弩兵", nameEn: "Chu Ko Nu", effect: "步弓兵", note: "「連弩兵」的英文名稱「Chu Ko Nu」音譯自「諸葛弩」，相傳與三國時代蜀漢軍師諸葛亮有關，但中文文獻其實更常稱其為「連弩」，意指可連續上弦發射的「重複弩」。考古與文獻證據顯示，此類弩機的出現其實早於諸葛亮兩百年左右，他很可能只是加以改良而非發明；操作時使用者裝填箭匣，只需反覆拉弦即可自動上箭連發，射速約三秒兩箭，在近兩千年後加特林機槍問世前堪稱射速最快的武器之一，但射程與威力遠不及大型單發弩。古代中國軍事家其實多認為此弩火力太弱、難堪大用，反而較常用作居家防身之用。" },
      { name: "龍舟", nameEn: "Dragon Ship", effect: "戰艦", note: "「龍舟」是中國文明在《決定版》新增的獨有升級單位，屬於「縱火船」(Fire Ship) 系列的進階型態。縱火船的原型源自拜占庭人承襲自古代地中海的造船傳統，以船首噴射黏稠易燃的祕密武器「希臘火」(Greek Fire) 攻擊敵船，是中世紀最令敵軍聞風喪膽的海戰兵器之一，其確切配方至今已失傳。中國版本以龍首裝飾船身，呼應龍在中國文化中與水、船隻的緊密連結，藉此凸顯其獨有單位的視覺辨識度（此設定的直接史料記載較少，此段主要依單位頁面描述整理）。" },
    ],
    uniqueTechDetails: [
      {
        name: "長城",
        nameEn: "Great Wall",
        effect: "城牆、瞭望塔系建築和火炮塔生命值 +30%",
        note: "中國萬里長城（Great Wall of China）是古代中國歷時約兩千年、由多個朝代陸續修築的大型防禦工事，現存規模最大、保存最完整的段落建於明朝（1368–1644年）。其雛形可追溯至西元前7世紀各諸侯國各自修築的邊境城牆，前221年秦始皇統一中國後，命大將蒙恬將秦、燕、趙等國原有城牆連接擴建，以抵禦北方游牧民族匈奴的侵擾，此後歷代持續增修，形成今日所見的「萬里長城」。",
      },
      {
        name: "火箭技術",
        nameEn: "Rocketry",
        effect: "弩砲、火箭車和樓船攻擊力 +25%；樓船會發射火箭",
        note: "「火箭技術」呼應中國在火藥與火箭發展史上的重要地位——一般認為火藥為中國所發明，並率先大量運用於火箭，兼具娛樂與軍事用途；早期火箭雖準確度不高，但聲光效果驚人，對缺乏應對經驗的敵軍仍具相當震懾與殺傷力。",
      },
    ],
    civBonuses: [
      "開始時村民 +3，但木材 -50 及食物 -200",
      "封建/城堡/帝王時代的科技費用 -5/10/15%",
      "城鎮中心視野 +7 並提供人口空間 +15",
      "火矛兵和火戰船在城堡/帝王時代移動速度 +5/10%",
    ],
    teamBonus: "農場食物 +10%",
  },
  {
    icon: "⛩️",
    nameZh: "日本人",
    nameEn: "Japanese",
    civType: "步兵文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "武士（Samurai）",
    uniqueTechs: "矢狹間（Yasama）、投石機強化（Kataparuto）",
    desc: "步兵攻擊速度自封建時代起提升33%，漁船生命值加倍且工作更快，獨有單位武士對敵方獨有單位有額外加成。",
    historicalBasis: [
      { nameZh: "中世紀日本（平安時代至戰國時代）", nameEn: "Medieval Japan — Heian to Sengoku period", period: "794 年起", note: "文明對應整個中世紀日本，而非單一朝代——因地理位置孤懸海外，日本發展出高度獨立於大陸文化的社會體系，藤原氏（Fujiwara）更主導了大半個平安時代（794–1185）的朝政。遊戲以步兵見長，擁有全遊戲最兇猛的步兵兵種；獨有單位「武士（Samurai）」是攻速快、具衝鋒攻擊、且對其他文明獨有單位有加成的步兵，直接取材自日本武士文化。「望樓（Hoardings，強化城堡防禦力的科技）」則呼應中世紀日本遍布全國的城郭防禦網絡。" },
    ],
    iconTrivia: "決定版中日本人的文明圖徽取材自「菊紋」（Kikumon），即日本皇室使用的十六瓣菊花紋章，也稱為「日本國璽」。",
    watermarkTrivia:
      "日本的文明紋章分別取自德川、豐臣與織田三大家族的家紋，呈現決定版中日本戰國時代具代表性的大名勢力紋章。",
    castleReference:
      "日本的專屬城堡是以大阪城（Osaka Castle）的主天守為原型，這座城郭由豐臣秀吉於1583年起興建，以高聳的多層天守與巨石壘砌的石垣著稱，是日本近世城郭建築的代表作之一。",
    // 遊戲模型對應的其實是大阪城的「天守閣」（主天守樓閣本身），不是整座城郭，
    // 原本只寫「大阪城」不夠精確，改成明確點出天守閣
    castlePrototypeNames: ["大阪城天守閣 Osaka Castle Tenshu"],
    castleRealBuildings: [
      {
        nameZh: "大阪城",
        nameEn: "Osaka Castle",
        wikiTitle: "大阪城",
      },
    ],
    uniqueUnitDetails: [{ name: "日本武士", nameEn: "Samurai", effect: "步兵", note: "「武士」（侍，原意為「侍奉者」）最初主要是騎馬弓箭手，日本平安末期至鎌倉初期的武士奉行「弓馬之道」，作戰時先以弓箭遠射，箭矢用盡才下馬拔刀近戰決勝負。隨著武士人數增加、財富分散，加上戰國時代動輒數萬人的步兵混戰逐漸取代小規模武士單挑，騎射訓練成本過高，武士才逐漸轉型為後世熟悉的持刀步戰形象。遊戲中武士對其他「獨有單位」享有額外攻擊加成，呼應其講究以寡擊眾、專挑強敵單挑決勝負的傳統精神；其死亡動畫曾一度呈現切腹（せっぷく）自盡的姿態，象徵武士寧死不受辱的武士道精神，《決定版》之後才改為較常規的倒地動畫。" }],
    uniqueTechDetails: [
      {
        name: "射箭孔",
        nameEn: "Yasama",
        effect: "瞭望箭塔系能發射額外箭矢",
        note: "矢狭間（やざま，Yasama/Yazama）是日文中對日本城堡箭孔的稱呼，字面由「矢」（箭）與「狭間」（縫隙、槍眼）組成，依日語連濁規則讀作「Yazama」。與歐洲中世紀城堡狹長箭孔不同，日本城堡的矢狭間設計較具彈性，戰國時代引入火藥武器後，也能因應鐵炮與火砲的使用需求而持續演變。",
      },
      {
        name: "彈射器",
        nameEn: "Kataparuto",
        effect: "巨型投石機攻擊與架設/拆解速度加快",
        note: "彈射器（カタパルト，Kataparuto）其實只是英文「catapult」（投石機）以片假名音譯而成的外來語，並非日文原生詞彙。維基頁面本身也指出，這項科技無論名稱或設定都不符史實：日本在火藥傳入之前幾乎沒有大型攻城器械傳統，因為中世紀日本城堡多為木造山城，地形不利於操作笨重的攻城武器。",
      },
    ],
    civBonuses: [
      "磨坊、伐木營地與採礦營地成本 -50%",
      "封建時代開始步兵攻擊速度 +33%",
      "馬弓騎兵對遠程士兵 (矛兵除外) 攻擊力 +2",
      "漁船在黑暗/封建/城堡/帝王時代工作速度 +5/10/15/20%；生命值 +100%",
    ],
    teamBonus: "戰船系視野 +4",
  },
  {
    icon: "🏛️",
    nameZh: "拜占庭人",
    nameEn: "Byzantines",
    civType: "防禦性文明",
    region: "地中海",
    architecture: "地中海建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "鐵甲聖騎兵（Cataphract）",
    uniqueTechs: "希臘火（Greek Fire）、兵站術（Logistica）",
    desc: "建築、城牆與農場的生命值上限隨時代提升，駱駝騎兵、掠奪者與長矛兵系列便宜25%，晉升帝王時代費用減少三分之一。獨有單位鐵甲聖騎兵是擅長對抗步兵與駱駝騎兵的重裝騎兵，配合防禦向的科技組合，很適合打持久戰、以守代攻的玩法，也是拜占庭在多人對戰中經常被稱為「全能」文明的原因。",
    historicalBasis: [
      { nameZh: "拜占庭帝國（東羅馬帝國）", nameEn: "Byzantine Empire", period: "4–15 世紀", note: "文明直接對應同名的拜占庭帝國，領土大致涵蓋今日希臘與土耳其一帶。遊戲中拜占庭人被定義為防禦性文明——建築、城牆與大門、農場的血量隨時代提升幅度最大，是全遊戲防禦體質最紮實的文明之一，非常適合「龜縮」打法，同時仍具備一定的攻擊彈性。獨有單位「鐵甲聖騎兵（Cataphract）」是擅長對抗步兵與駱駝騎兵的重騎兵，獨有科技「希臘火（Greek Fire）」直接取材自拜占庭海軍著名的秘密武器，可強化火船、蒙鎮戰船與轟炸塔的攻擊範圍。" },
    ],
    iconTrivia:
      "決定版中拜占庭的文明圖徽是一面跟鐵甲聖騎兵所用相同款式的風箏盾，上面繪有「四字十字」紋章，這個符號自13世紀中葉起被巴列奧略王朝採用為家族徽記。",
    watermarkTrivia:
      "決定版中拜占庭的文明紋章是雙頭鷹；決定版推出前，此處描繪的則是一尾魚與一位漁夫，這是羅馬帝國時期早期基督徒使用的暗語符號，歷經拜占庭聖像破壞運動後仍流傳下來。",
    castleReference:
      "拜占庭的專屬城堡外觀近似君士坦丁堡的狄奧多西城牆（Theodosian Walls）城防形制。這道陸牆始建於狄奧多西二世在位的5世紀初，由護城河、外牆與內牆構成三重防線，是中世紀歐洲最堅固的城防工事，直到1453年才被鄂圖曼的火砲攻破。",
    castlePrototypeNames: ["狄奧多西城牆 Theodosian Walls"],
    // 狄奧多西城牆本身的維基條目併在「君士坦丁堡城牆」（Walls of Constantinople）這篇
    // 大條目底下，沒有獨立成一篇，wikiTitle 用整篇的標題查，標題顯示仍用狄奧多西城牆
    // （castlePrototypeNames 指名的精確結構）
    castleRealBuildings: [
      {
        nameZh: "狄奧多西城牆",
        nameEn: "Theodosian Walls",
        wikiTitle: "Walls of Constantinople",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [{ name: "拜占庭聖騎兵", nameEn: "Cataphract", effect: "騎兵", note: "「Cataphract」源自希臘文，意為「全副武裝、包覆嚴實」，指人馬皆披掛重甲的重裝騎兵，是拜占庭承襲羅馬軍事傳統下培養出的菁英兵種，兼用弓箭與長劍作戰，特別適合在小亞細亞等開闊平原上對抗周邊的輕裝騎兵民族。拜占庭帝國後來喪失小亞細亞這片盛產戰馬與騎兵兵源的土地，也被視為其軍事力量衰退的原因之一。遊戲最初的聖騎兵模型其實較接近西歐全身板甲騎士，《決定版》才改為更符合史實的札甲搭配鎖甲裝扮；現實中重騎兵面對輕騎兵的騷擾戰術未必佔優，但如鄂圖一世於萊希費爾德會戰擊敗馬扎爾輕騎兵一役，證明只要戰術得宜，重騎兵仍能獲勝。" }],
    uniqueTechDetails: [
      {
        name: "希臘之火",
        nameEn: "Greek Fire",
        effect: "火戰船射程 +1；提升德羅蒙戰艦和火炮塔爆炸半徑",
        note: "希臘火（Greek Fire）是拜占庭帝國著名的海戰縱火武器，成分至今未有定論，推測含石油、硫磺等易燃物質，即使潑水仍能持續燃燒；史料顯示其實際使用時多為黏稠液態或泥狀物，須抵近敵艦才能直接潑灑到甲板上，射程其實很短——這與遊戲中此科技「增加射程」的設計方向相反，維基百科也點出此設計與史實有出入。",
      },
      {
        name: "後勤",
        nameEn: "Logistica",
        effect: "拜占庭聖騎兵對步兵造成踐踏傷害且攻擊力 +6",
        note: "「Logistica」源自古希臘、拉丁文中與軍事後勤（logistics）相關的詞彙，指軍隊調度、補給與訓練體系。拜占庭帝國在羅馬滅亡後仍延續逾千年，很大程度上仰賴精良的後勤制度、訓練有素的軍官與嚴謹的軍事傳統，以較小規模但裝備精良的菁英部隊克敵制勝，其中最具代表性的正是能兼具弓騎與衝鋒能力的鐵甲聖騎兵（Cataphract）。",
      },
    ],
    civBonuses: [
      "黑暗/封建/城堡/帝王時代建築生命值 +10/20/30/40%",
      "駱駝騎兵、矛兵和長槍兵系單位費用 -25%",
      "城鎮瞭望、城鎮巡邏免費",
      "升級至帝王時代費用 -33%",
      "火戰船和德羅蒙戰艦攻擊速度 +25%",
    ],
    teamBonus: "僧侶治療速度 +100%",
  },
  {
    icon: "🛕",
    nameZh: "馬雅",
    nameEn: "Mayans",
    civType: "弓兵文明",
    region: "中美洲",
    architecture: "美洲建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "羽飾弓箭手（Plumed Archer）",
    uniqueTechs: "呼爾切標槍兵（Hul'che Javelineers）、霍爾坎戰士（Holcans）",
    desc: "中美洲文明，步行弓箭手隨時代遞減造價，城牆造價減半，資源存量也比其他文明多兩成。獨有單位羽飾弓箭手擁有更高的生命值與護甲、移動速度也較快，攻擊力則略低於一般弓箭手，適合以數量與機動性彌補單體輸出的不足，搭配鷹眼戰士系列可以組成相當靈活的騷擾部隊。",
    historicalBasis: [
      { nameZh: "馬雅文明（提卡爾與卡拉克穆爾）", nameEn: "Maya civilization — Tikal & Calakmul", period: "古典期約 250–900 年", note: "文明並非對應單一王朝，而是猶加敦叢林中林立的馬雅城邦文明，尤其以兩大死敵城邦 提卡爾（Tikal）與卡拉克穆爾（Calakmul）的百年爭霸為代表——雙方長期透過聯姻、戰爭與附庸城邦結盟角力，是古典期馬雅政治史的主線。文明頁面強調馬雅以叢林中高聳的石造金字塔神廟聞名，遊戲內以低價、齊全升級的弓箭手部隊（羽毛弓箭手）為特色。馬雅與阿茲特克同批於《The Conquerors》資料片加入，兩者都沒有像羅馬人、維京人、朝鮮人那樣的專屬戰役。" },
    ],
    iconTrivia:
      "馬雅的文明圖徽取材自馬雅文字中的「Men」符號，意思是「老鷹」，是卓爾金曆（滾動式260天曆法）中的一個日名符號。",
    watermarkTrivia:
      "馬雅的文明紋章取自庫庫爾坎（Kukulkan，意為「羽蛇」），是猶加敦馬雅人信奉的中美洲羽蛇神，圖樣原型來自亞斯奇蘭（Yaxchilan）遺址的浮雕。",
    castleReference:
      "馬雅的專屬城堡是一座泛中美洲式的階梯金字塔，牆面浮雕鬆散取材自馬雅普克式（Puuc）風格，並帶有玉飾殘件與源自大神廟（Templo Mayor）重建樣貌的屋脊冠飾（almenas）；頂部入口的形制則近似烏斯馬爾（Uxmal）的魔法師金字塔。",
    castlePrototypeNames: ["中美洲金字塔 Mesoamerican Pyramid"],
    uniqueUnitDetails: [
      {
        name: "羽毛箭射手",
        nameEn: "Plumed Archer",
        effect: "步弓兵",
        note: "馬雅獨有單位「羽毛箭射手」對應的兵種可能即馬雅語中的「Holkan」，字面近似「蛇首」，引申為「戰士」，此類戰士隸屬馬雅軍事統帥麾下，僅在出征作戰期間才能領得報酬。馬雅社會重視活捉戰俘獻祭而非單純殺敵，弓箭手的地位其實低於鷹勇士等其他戰士階級，多由出身較低、技藝較普通者擔任，其角色也常是「射傷」而非「射殺」；地位較高、企圖心較強者則多半投身鷹勇士行列，以爭取捕俘立功的機會。真正精銳、經驗老到的弓箭手才能晉升為精銳羽毛箭射手，在需要速戰速決、瓦解敵軍士氣時發揮箭雨齊射的威力。",
      },
    ],
    uniqueTechDetails: [
      {
        name: "胡爾切擲矛兵",
        nameEn: "Hul'che Javelineers",
        effect: "矛兵能發射額外箭矢",
        note: "胡爾切（hul'che）是馬雅人常用的遠程武器，本質上是一根前端開槽、用來輔助投擲的木製長桿，馬雅擲矛兵以此高速甩出標槍或箭矢，藉此在戰場上形成密集的火力。類似的「擲矛器」在美洲原住民文化中相當普遍，例如阿茲提克人（Aztecs）使用的阿特拉特爾（Atlatl），中南美洲各文明相對歐亞大陸更長期依賴此類投擲武器，而非改用弓箭或早期火器。",
      },
      {
        name: "霍爾坎戰士",
        nameEn: "Holcans",
        effect: "鷹勇士生命值 +40",
        note: "霍爾坎（holkan）字面意思是「蛇頭」，引申為「戰士」，在馬雅社會中指效力於領主或城邦、負責領土防禦與政治衝突的精銳戰士，由馬雅軍事統帥指揮，僅在出征時領取薪餉。此科技原名「黃金國」（El Dorado），源自16、17世紀西班牙殖民者間流傳的黃金城傳說，但該傳說地點多指向南美洲亞馬遜盆地，與馬雅文明並無直接關聯；《征服者》手冊的說法則將其詮釋為馬雅人保衛財富的決心，同樣與黃金國傳說本身無關。",
      },
    ],
    civBonuses: [
      "開始時村民 +1，但食物 -50",
      "資源持續時間 +15%",
      "封建/城堡/帝王時代步弓兵的成本 -10/20/30%",
    ],
    teamBonus: "城牆成本 -50%",
  },
  {
    icon: "🕌",
    nameZh: "波斯人",
    nameEn: "Persians",
    civType: "騎兵文明",
    region: "中東",
    architecture: "中東建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "戰象（War Elephant）",
    uniqueTechs: "卡曼達蘭（Kamandaran）、城塞化（Citadels）",
    desc: "以薩珊、薩法維等波斯王朝為原型，開局多50食物與50木材，城鎮中心與碼頭生命值加倍。獨有單位戰象生命值高達620，是遊戲中最耐打的單位之一，但移動緩慢，需要善用其對建築的加成傷害。",
    historicalBasis: [
      {
        nameZh: "薩珊帝國、粟特城邦與薩曼王朝",
        nameEn: "Sasanian Empire, Sogdian city-states & Samanid Empire",
        period: "3–10 世紀",
        note: "早期對應延續帕提亞帝國遺產的薩珊波斯帝國、中亞粟特諸城邦，以及 9、10 世紀的薩曼王朝，年代跨度相當廣。",
      },
      {
        nameZh: "薩非王朝",
        nameEn: "Safavid dynasty",
        period: "1501–1736 年",
        note: "對應 16 至 18 世紀的政權，與前面幾個早期波斯系政權相隔數百年，是文明代表時間跨度的後半段。",
      },
    ],
    iconTrivia:
      "波斯的文明圖徽取材自「西摩夫」的形象，這是波斯神話中的奇幻生物，擁有鳥的翅膀、狗的頭與獅子的爪。",
    watermarkTrivia:
      "波斯的文明紋章取自瑣羅亞斯德教（祆教）重要象徵「法拉瓦哈」（Faravahar）；決定版推出前，此處則是一塊刻有波斯詩句的六角磚飾，樣式類似土耳其科尼亞希爾恰勒經學院（Sırçalı Medrese）所見的磚雕。",
    castleReference:
      "波斯的城堡外觀近似伊朗巴姆古城（Arg-e Bam）的城門建築，不過遊戲中改用石材建造並簡化了造型，巴姆古城原建築其實是以土坯磚砌成；入口處另雕有波斯傳說旗幟「德拉弗什・卡維亞尼」（Derafsh Kaviani）的圖案。",
    castlePrototypeNames: ["巴姆古城城門 Arg-e Bam"],
    uniqueUnitDetails: [
      { name: "戰象", nameEn: "War Elephant", effect: "騎兵", note: "波斯是中東地區最後仍在戰場上運用戰象的古文明之一，戰象多半購自或引進自印度，體型龐大、極難殺死，衝入敵陣時能造成重大心理壓力、使敵軍陣型潰散，卻也十分難以駕馭控制。就史實而言，真正大量使用戰象的其實是薩珊波斯（Sassanid Persia），伊斯蘭勢力興起後，戰象戰術在中東地區逐漸式微，此後僅零星見於花剌子模等少數波斯化政權，例如花剌子模軍隊即曾在蒙古入侵撒馬爾罕時投入戰象迎戰，最終仍不敵蒙古的投石機部隊。值得一提的是，儘管官方設定聲稱波斯戰象引進自印度，遊戲中戰象模型的大耳朵與傾斜額頭等特徵，其實更接近非洲象而非亞洲象。" },
      { name: "薩瓦爾", nameEn: "Savar", effect: "騎兵", note: "「薩瓦爾」是《山地皇族》資料片新增的波斯獨有兵種，取代原本的白銀騎士（Paladin），其原型是薩珊波斯（Sassanid Persia）的精銳騎兵兵團「阿斯瓦蘭」(Aswaran)——與拜占庭聖騎兵（Cataphract）系出同源的重裝騎兵傳統。有別於聖騎兵擅長剋制步兵並抵抗反騎兵攻擊，薩瓦爾在遊戲中被設計成對弓箭手特別具有攻擊加成，某種程度呼應了波斯與拜占庭長年於美索不達米亞、小亞細亞一帶交鋒、彼此借鑑騎兵戰術與裝備的歷史背景（此單位為近年新增，官方史料頁面內容相對簡短）。" },
    ],
    uniqueTechDetails: [
      {
        name: "波斯弓兵",
        nameEn: "Kamandaran",
        effect: "弓兵系單位黃金花費由額外木材成本取代",
        note: "「Kamandaran」一詞維基百科並未提供命名典故的專門考據，僅能從字面推測：波斯語「کمان」(kamān) 意為「弓」，加上表示人物的字尾後近似「弓箭手／持弓者」之意，與科技效果聚焦於弓兵系單位相符，但此推測未見於維基原文，僅供參考。",
      },
      {
        name: "堡壘",
        nameEn: "Citadels",
        effect: "城堡攻擊 +4，對抗衝車 +3，對抗步兵 +3，承受傷害 -25%",
        note: "「堡壘（Citadel）」指城市中地勢較高、防禦力更強的核心要塞區，是統治者與守軍在主城牆失守後可長期固守之處，性質不同於單純作為貴族居所的城堡（Castle）。波斯歷史上著名的堡壘包括巴姆堡壘（Bam Citadel，可追溯至阿契美尼德時期）、伊扎德哈斯特堡壘（Izadkhast Citadel）與帕提亞人所建的札哈克堡壘（Zahhak Citadel）等。",
      },
    ],
    civBonuses: [
      "開始時木材 +50 和食物 +50",
      "城鎮中心和碼頭生命值 +100%，在黑暗/封建/城堡/帝王時代工作速度提升 +5/10/15/20%",
      "城堡時代可使用安息人戰術",
      "可以在帝王時代建造商隊旅館",
    ],
    teamBonus: "騎士系單位對遠程士兵攻擊 +2",
  },
  {
    icon: "🗿",
    nameZh: "阿茲特克人",
    nameEn: "Aztecs",
    civType: "步兵與僧侶文明",
    region: "中美洲",
    architecture: "美洲建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "美洲豹戰士（Jaguar Warrior）",
    uniqueTechs: "阿特拉特爾（Atlatl）、花之戰爭（Garland Wars）",
    desc: "開局附贈鷹眼偵察兵，村民額外負重加成帶來穩定的經濟優勢。獨有單位美洲豹戰士每擊殺一名敵方軍事單位就會提升攻擊力，是相當強勢的步兵剋制單位。",
    historicalBasis: [
      { nameZh: "阿茲特克帝國（三方同盟）", nameEn: "Aztec Empire", period: "約 1428–1521 年", note: "文明對應今日墨西哥中部的阿茲特克帝國。阿茲特克人原是 12 世紀後遷入墨西哥谷地的北方部落，在中部政局混亂中逐漸崛起，於湖畔小鎮建城（即日後首都特諾奇提特蘭），並發展出高度崇尚戰士精神的社會。遊戲設計上強調其軍事生產速度快、經濟效率高，並以「聖物產金加成」的隊伍加成呼應阿茲特克的祭祀與戰爭文化。" },
    ],
    iconTrivia:
      "阿茲特克的文明圖徽取材自《門多薩手抄本》（1541年）中反覆出現的阿茲特克盾牌圖案，決定版推出前，這個圖案也曾是美洲豹戰士的盾牌設計。",
    watermarkTrivia:
      "阿茲特克的文明紋章取自阿茲特克太陽石（俗稱「阿茲特克曆法石」）；決定版推出前的版本則是同一件文物的臉部特寫。",
    castleReference:
      "阿茲特克的專屬城堡是一座泛中美洲式的階梯金字塔，頂部神廟的屋頂形制近似馬雅古城帕連克（Palenque）的神廟，牆面帶有馬雅普克式（Puuc）的格紋浮雕，入口兩側則立有源自奇琴伊察的羽蛇神（Kukulcán）石柱。",
    castlePrototypeNames: [
      "中美洲金字塔 Mesoamerican Pyramid",
      "帕連克神廟屋頂 Mayan Temples, Palenque",
      "馬雅普克式格紋浮雕 Puuc-style Lattice Reliefs",
      "羽蛇神石柱（奇琴伊察） Kukulcán Serpent Columns, Chichen Itza",
    ],
    uniqueUnitDetails: [{ name: "豹勇士", nameEn: "Jaguar Warrior", effect: "步兵", note: "「豹勇士」（那瓦特語 ōcēlōtl）與鷹勇士（cuāuhtli）同屬阿茲特克軍隊中地位對等的精英戰士階級，合稱「cuāuhocēlōtl」，須捕獲至少四名戰俘才能晉身此列；不同之處在於豹勇士出身可以是平民或貴族，鷹勇士則僅限貴族子弟擔任。豹勇士頭戴代表美洲叢林中最兇猛掠食者「美洲豹」的頭盔與豹紋戰袍作為部隊圖騰，作戰時使用鑲有黑曜石刃的木劍「馬卡納」(macana)，雖不如鋼鐵武器具穿透力，卻能長時間維持鋒利刃緣。遊戲中豹勇士「每擊殺一名敵方軍事單位可疊加攻擊力、上限四次」的能力，正呼應了阿茲特克戰士需累積四次捕俘功績才能晉升精英的傳統制度。" }],
    uniqueTechDetails: [
      {
        name: "擲矛器",
        nameEn: "Atlatl",
        effect: "矛兵攻擊 +1，射程 +1",
        note: "「Atlatl」是古典納瓦特語（Nahuatl）詞彙，指投矛器——一端帶有凹槽的木棍，用來延伸使用者手臂長度，讓投擲的標槍或飛鏢獲得更大動能與射程。阿茲特克戰士廣泛使用這種投擲器，有效射程可達百米以上。",
      },
      {
        name: "榮冠戰爭",
        nameEn: "Garland Wars",
        effect: "步兵攻擊 +4",
        note: "這項科技的命名典故是阿茲特克的「花之戰爭」（Xochiyaoyotl，Flower Wars）——阿茲特克帝國與特拉斯卡拉（Tlaxcala）等鄰邦之間的一種儀式性戰爭，主要目的並非奪取土地，而是俘獲戰俘以供宗教獻祭之用，是阿茲特克宗教與軍事文化中相當獨特的制度。",
      },
    ],
    civBonuses: [
      "開始時黃金 +50",
      "村民攜帶量 +3",
      "軍事單位訓練速度 +15%",
      "每研究一項修道院科技即可讓僧侶生命值 +5",
    ],
    teamBonus: "聖物產生黃金 +33%",
  },
  {
    icon: "🛖",
    nameZh: "馬來人",
    nameEn: "Malay",
    civType: "海軍文明",
    region: "東南亞",
    architecture: "東南亞建築",
    expansion: "世紀帝國II：崛起的拉惹",
    uniqueUnit: "克里士短劍兵（Karambit Warrior）",
    uniqueTechs: "海洋霸權（Thalassocracy）、強制徵兵（Forced Levy）",
    iconTrivia:
      "馬來的文明圖徽取材自亞齊傳統盾牌「Peurise Awe」，這種盾牌以藤條編成，並飾有六角形黃銅裝飾。",
    watermarkTrivia:
      "馬來的文明紋章（置於導覽列中央）取材自婆羅浮屠（Borobudur）浮雕中的帆船圖像；決定版推出前，導覽列左下角另有取自「滿者伯夷太陽」（Surya Majapahit）圖騰的日徽圖案。",
    castleReference:
      "馬來的城堡並非取材自傳統城堡，而是以蘇門答臘米南佳保族傳統高腳屋「水牛角屋」（Rumah Gadang）為藍本，額外加上石造地基則是美術上的自由發揮——中世紀馬來人實際上只建造木造或竹造柵欄，並未興建石造城堡。",
    castlePrototypeNames: ["水牛角屋 Rumah Gadang"],
    castleRealBuildings: [
      {
        nameZh: "水牛角屋",
        nameEn: "Rumah Gadang",
        wikiTitle: "水牛角屋",
      },
    ],
    desc: "以滿者伯夷、室利佛逝等東南亞海上王國為原型，升級時代速度加快66%，步兵護甲升級全部免費。獨有單位克里士短劍兵造價低廉、只佔半人口空間，適合大量生產打人海戰術；碼頭可升級為能連射箭矢的港口建築，海軍戰力同樣不容小覷。",
    historicalBasis: [
      {
        nameZh: "三佛齊",
        nameEn: "Srivijaya",
        period: "約 7–13 世紀",
        note: "以蘇門答臘為根據地、長年掌控麻六甲海峽航運的王國，是文明對應的政權中年代最悠久的一個。",
      },
      {
        nameZh: "滿者伯夷",
        nameEn: "Majapahit Empire",
        period: "1293–1527 年",
        note: "以爪哇為根據地，接續三佛齊而起，是東南亞群島史上疆域最遼闊的印度教政權之一，也是印尼史上最後一個大型印度教帝國。",
      },
    ],
    uniqueUnitDetails: [{ name: "爪刀勇士", nameEn: "Karambit Warrior", effect: "步兵", note: "「爪刀」(Karambit) 是源自印尼的彎刀，依當地傳說，其弧形刀刃造型靈感來自老虎的利爪，原本是狩獵與農耕用的工具，後來才發展成近身格鬥武器。爪刀的獨特弧形設計讓使用者不必大幅度移動身體即可切換攻擊距離，並能以單一手臂動作連續發動多次攻擊——遊戲中爪刀勇士正是少數雙手同時揮舞兩把武器攻擊的單位之一。作為馬來文明在遊戲中人口占用最低（僅0.5人口）、造價最低廉的兵種，爪刀勇士的設計也呼應了此武器輕巧靈活、可快速連擊的實戰特性。" }],
    uniqueTechDetails: [
      {
        name: "海上霸主",
        nameEn: "Thalassocracy",
        effect: "碼頭升級為海港",
        note: "「海上霸主」(Thalassocracy)一詞源自希臘語「thalassa」（海洋）與「kratia」（統治），意指掌控海權的國家。得益於馬來群島豐富的資源與戰略位置，室利佛逝（Srivijaya）等海上王國自數世紀前便在此興起，往來印度與中國航線的商船會停靠其港口進行貿易與補給。",
      },
      {
        name: "強制徵兵",
        nameEn: "Forced Levy",
        effect: "民兵系單位的黃金花費由額外的食物花費取代",
        note: "「levy」在英語中泛指強制徵召、通常不支薪的臨時部隊，常用來描述中世紀徵兵制度下拼湊而成的兵員，並非專屬於某個特定歷史事件的稱呼。就維基現有資料，並未找到此科技名稱與馬來文明史直接對應的專屬來源，應理解為對「強制徵兵」這一普遍軍事現象的泛稱式命名。",
      },
    ],
    civBonuses: [
      "升級至下一個時代的速度 +66%",
      "免費升級步兵護甲",
      "矛象伕在城堡/帝王時代時的花費 -25/35%",
      "漁網花費 -33% 並提供食物 +200%",
    ],
    teamBonus: "碼頭視線 +6",
  },
  {
    icon: "🏺",
    nameZh: "薩拉森人",
    nameEn: "Saracens",
    civType: "駱駝與海軍文明",
    region: "中東",
    architecture: "中東建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "馬木路克（Mameluke）",
    uniqueTechs: "配重投石機（Counterweights）、醫院（Bimaristan）",
    desc: "以中東地區為背景，駱駝騎兵與馬木路克額外獲得生命值加成，戰船攻擊速度提升25%。獨有單位馬木路克能在遠距離投擲武器剋制騎兵，是相當靈活的駱駝系單位。",
    historicalBasis: [
      { nameZh: "贊吉王朝、阿尤布王朝與馬木路克蘇丹國", nameEn: "Zengids, Ayyubid & Mamluk Sultanates", period: "12–13 世紀為主", note: "文明代表中世紀中東與北非的阿拉伯民族及其建立的哈里發國、酋長國等政體，並特別點名塞爾柱突厥系的 贊吉王朝（Zengids）與其後的阿尤布、馬木路克蘇丹國。努爾丁（Nur ad-Din，在位 1146–1174）出身統治敘利亞塞爾柱行省的贊吉王朝；薩拉丁（Saladin，在位 1174–1193） 則是埃及與敘利亞的第一位蘇丹、阿尤布王朝的創建者，庫德裔遜尼派穆斯林，領導對抗十字軍國家的著名戰役。獨有單位「馬木路克（Mameluke）」是具遠程攻擊的駱駝騎兵，直接呼應馬木路克蘇丹國以奴隸出身的精銳騎兵聞名於世的軍事傳統。" },
    ],
    iconTrivia:
      "決定版中薩拉森人的文明圖徽取材自伊斯蘭符號「哈茲布徽記」（Rub el Hizb），黑色底色象徵阿拔斯王朝（Abbasid Caliphate）。",
    watermarkTrivia:
      "薩拉森的文明紋章是阿拉伯文「太斯米」（Bismillah，意為「奉至仁至慈真主之名」）的書法字樣；決定版推出前，此處描繪的是阿拉伯傳說中的巨獸「貝哈穆特」（Bahamut），即《聖經》巨獸「貝希摩斯」（Behemoth）的阿拉伯版本。",
    castleReference:
      "薩拉森的專屬城堡一般認為以薩拉丁興建的開羅城堡（Cairo Citadel）為主體，城垛採摩爾式樣（近似馬拉喀什的穆拉比特庫巴），整體配置則與義大利那不勒斯的新堡（Castel Nuovo）相仿。",
    castlePrototypeNames: ["開羅城堡 Cairo Citadel"],
    uniqueUnitDetails: [{ name: "阿拉伯奴隸兵", nameEn: "Mameluke", effect: "騎兵", note: "「Mamlūk」（馬穆魯克）字面意思是「被統治者」，源自阿拉伯語表示「統治」的字根，指中世紀阿拉伯統治者透過買賣或俘虜蓄養、訓練成軍的奴隸戰士；由於早期穆斯林之間禁止互相征戰，蓄奴為兵便成為繞過此一禁忌、組建精銳部隊的手段，兵源涵蓋突厥、切爾克斯、喬治亞、亞美尼亞乃至希臘、阿爾巴尼亞與南斯拉夫等地的奴隸。西元1260年，埃及的馬穆魯克軍隊在敘利亞的艾因賈魯戰役中擊敗蒙古大軍，阻止蒙古勢力繼續南下尼羅河與北非，是少數能擊退蒙古鐵騎的部隊；其後馬穆魯克更反過來推翻原本的阿拉伯統治者、自立為王，直到十八世紀才被拿破崙於金字塔戰役中擊潰。值得一提的是，遊戲中薩拉森「阿拉伯奴隸兵」以駱駝代步，但史實中馬穆魯克其實是以馬匹作戰的騎兵。" }],
    uniqueTechDetails: [
      {
        name: "狂熱",
        nameEn: "Bimaristan",
        effect: "僧侶會自動治療附近多個單位",
        note: "「Bimaristan」（بِيْمَارِسْتَان）一詞源自波斯語，字面意思是「病人所在之處」，在阿拉伯語中也稱為「dar al-shifa」或「maristan」，指的是伊斯蘭世界歷史上專門收治病患的醫院機構，中世紀伊斯蘭世界的醫療與醫學教育體系即以此類機構為核心發展。",
      },
      {
        name: "配重",
        nameEn: "Counterweights",
        effect: "巨型投石機和輕型投石車系單位攻擊 +15%",
        note: "配重投石機（counterweight trebuchet）以重物下墜取代人力拉繩來提供拋射動力，曾被形容為中世紀「最強大的武器」之一；阿拉伯文獻稱之為「manjaniq maghribi（摩洛哥砲）」或「majaniq ifranji（法蘭克／敘利亞砲）」，中國史料則稱為「回回砲」。其起源眾說紛紜，現存最早的文字與圖像記載出自1187年一篇評述薩拉丁（Saladin）征戰事蹟的文獻，但也有學者主張穆斯林世界的配重投石機出現得更早。",
      },
    ],
    civBonuses: [
      "市集交易費用僅需 5%；市集木材費用 -100",
      "駱駝單位生命值 +25%",
      "戰船系單位攻擊速度 +25%",
      "運輸船生命值 +100%，攜帶量 +20",
    ],
    teamBonus: "步弓兵和矛兵單位對建築物的攻擊 +2",
  },
  {
    icon: "🏰",
    nameZh: "斯拉夫人",
    nameEn: "Slavs",
    civType: "步兵與攻城文明",
    region: "東歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "波雅爾（Boyar）",
    uniqueTechs: "要塞（Detinets）、德魯日納（Druzhina）",
    desc: "農夫工作速度加快15%，攻城武器造價便宜15%。獨有單位波雅爾是重裝騎兵，格擋近戰傷害的能力強，但相對不耐遠程攻擊。",
    historicalBasis: [
      { nameZh: "基輔羅斯（分裂前的東斯拉夫認同）", nameEn: "Kievan Rus' — pre-split East Slavic identity", period: "約 9–13 世紀", note: "文明代表基輔羅斯治下、尚未分化為個別民族認同的東斯拉夫人整體，涵蓋今日西俄羅斯、烏克蘭與白俄羅斯境內的羅斯諸公國與城邦。文明頁面形容這是一個「由斯拉夫人組成、由維京人統治、由希臘人教化、又被蒙古人分裂」的族群，其後才逐漸演變出至今仍存在差異的斯拉夫語言與文化。文明圖徽取材自智者雅羅斯拉夫（Yaroslav the Wise）時代留里克王朝（Rurikids）使用的三叉戟紋章。" },
    ],
    iconTrivia:
      "斯拉夫的文明圖徽取材自留里克王朝於智者雅羅斯拉夫時代使用的三叉戟徽記，這個符號如今已成為烏克蘭國徽的核心圖案。",
    watermarkTrivia:
      "斯拉夫的文明紋章是一頂波雅爾頭盔（亦稱格聶茲多沃／羅斯式淚滴形頭盔）；決定版推出前，此處描繪的是莫斯科大公國所使用的雙頭鷹圖案。",
    castleReference:
      "斯拉夫的專屬城堡與兩座磚造要塞皆有相似之處：俄羅斯的下諾夫哥羅德克里姆林（Nizhny Novgorod Kremlin，16世紀初完工的環形城塞），以及波蘭的馬爾堡城堡（Malbork Castle，條頓騎士團總部，是全世界面積最大的磚造城堡）。",
    castlePrototypeNames: [
      "下諾夫哥羅德克里姆林 Nizhny Novgorod Kremlin",
      "馬爾堡城堡 Malbork Castle",
    ],
    uniqueUnitDetails: [{ name: "貴族鐵騎", nameEn: "Boyar", effect: "騎兵", note: "「貴族鐵騎」原文「Boyar」（波雅爾）其實是中世紀保加利亞、塞爾維亞、東斯拉夫、瓦拉幾亞與摩爾多瓦等地封建貴族的最高階級稱號，地位僅次於在位公爵或（保加利亞的）沙皇，時間橫跨十世紀至十七世紀，此字後來在俄羅斯、烏克蘭、羅馬尼亞等地仍作為姓氏留存至今。值得注意的是，「波雅爾」原意單純指貴族身分與統治地位，未必代表其人真的上陣作戰，史實上波雅爾其實鮮少親臨前線；真正對應遊戲中重裝騎兵形象的斯拉夫戰士，應是被稱為「維佳茲」(vityaz) 的武士階層，地位大致相當於西歐騎士，也是後世東斯拉夫傳說中「勇士」(bogatyr) 形象的原型。遊戲中貴族鐵騎的造型其實融合了多種文化元素，例如疑似薩拉森風格的盾牌與庫曼式面罩，反映出開發團隊在考據上的取捨與妥協。" }],
    uniqueTechDetails: [
      {
        name: "羅斯堡壘",
        nameEn: "Detinets",
        effect: "城堡和瞭望塔系建築的 40% 石料費用由額外的木材費用取代",
        note: "底特涅茨（Детинец，Detinets）是古羅斯（Kievan Rus'）城市中設防的中心城塞區域，語意近似「克里姆林」（kremlin）或城堡（citadel），在基輔、切爾尼戈夫、諾夫哥羅德等城市的史料中均有記載，最早可追溯至11世紀末的古俄語手稿。這個詞的字源尚無定論，一說認為源自古東斯拉夫語「deti」（孩童），意指圍城時用來藏匿孩童與弱勢居民的場所。",
      },
      {
        name: "王家侍從",
        nameEn: "Druzhina",
        effect: "步兵會造成踐踏傷害",
        note: "德魯日納（дружина，Druzhina；波蘭語作 drużyna，意為「隊伍、夥伴團」）是早期波蘭與羅斯公國中協助王公治理領地的武裝扈從團體，最初成員多為北歐（諾斯）戰士，之後逐漸融入當地斯拉夫貴族與各族冒險者。其資深成員稱為波雅爾（Boyar），是王公最親近的顧問，這個詞在13世紀後逐漸不再使用。",
      },
    ],
    civBonuses: [
      "農夫工作速度 +15%",
      "縱火、軟甲免費",
      "攻城器製造所單位費用 -15%",
      "僧侶移動速度 +20%",
    ],
    teamBonus: "軍事建築 (城堡除外) 提供人口空間 +5",
  },
  {
    icon: "🏹",
    nameZh: "不列顛人",
    nameEn: "Britons",
    civType: "步弓兵文明",
    region: "西歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "長弓兵（Longbowman）",
    uniqueTechs: "自耕農（Yeomen）、戰狼（Warwolf）",
    desc: "弓箭手射程隨科技提升而加大，牧羊放牧範圍也較大，獨有單位長弓兵擁有全遊戲數一數二的攻擊距離。",
    historicalBasis: [
      { nameZh: "中世紀英格蘭（盎格魯－薩克遜與盎格魯－諾曼）", nameEn: "Medieval England — Anglo-Saxon & Anglo-Norman", period: "中世紀盛期至晚期", note: "文明代表中世紀盛期至晚期的英格蘭人與盎格魯－諾曼人，在多場戰役中以敵方陣營現身，也是《Edward Longshanks（長腿愛德華）》戰役的主角文明。文明頁面特別指出「不列顛人（Britons）」一詞其實用詞不精確——中世紀並不存在「不列顛」這個統一民族概念，加上遊戲中蘇格蘭另由塞爾特人代表，嚴格來說應稱為「英格蘭人（English）」。遊戲以長弓兵（Longbowman）為獨有單位、城鎮中心造價減免與遠距射程加成，呼應英格蘭長弓兵在中世紀戰場上的盛名。" },
    ],
    iconTrivia:
      "決定版中不列顛人的文明圖徽取材自金雀花王朝（Angevin Dynasty）的紋章，此紋章後來演變為英格蘭王室紋章；金雀花王朝是中世紀統治英格蘭的重要王朝，其紋章上的獅子圖案深刻影響了後世英國王室紋章的傳統。",
    watermarkTrivia:
      "決定版中不列顛的文明紋章取材自蘭開斯特紅玫瑰（Red Rose of Lancaster），這是14世紀蘭開斯特王室採用的紋章徽記，日後也成為玫瑰戰爭中蘭開斯特陣營的代表符號。",
    castleReference:
      "不列顛的專屬城堡外觀近似英格蘭薩塞克斯郡博迪亞姆城堡（Bodiam Castle，建於14世紀末）的前門——這座護城河環繞的城堡是英式中世紀城堡的經典代表。",
    castlePrototypeNames: ["博迪亞姆城堡 Bodiam Castle"],
    uniqueUnitDetails: [{ name: "長弓兵", nameEn: "Longbowman", effect: "步弓兵", note: "「長弓」(Longbow) 一般以紫杉木整根削製而成，弓身可達五、六英尺，能射出約三英尺長的箭矢，熟練弓手可兼顧射程與準度。英格蘭國王愛德華一世（「長脛王」）看重此武器的價值，此後英軍在中世紀大量編組長弓兵部隊，甚至一度規定週日除射箭外禁止其他運動，以確保弓手勤加練習。長弓兵慣用的戰術是全軍弓手同時朝敵軍聚集區域齊射可穿甲的長箭「鏃箭」(bodkin)，形成密集箭雨而非瞄準特定目標，克雷西、普瓦捷與阿金庫爾等百年戰爭名戰役中，法軍騎士無不對漫天蔽日的箭雨聞之色變。不過現實中英格蘭長弓的有效射程其實未必勝過亞洲複合弓，遊戲賦予長弓兵超長射程主要是出於遊戲性考量而非史實。" }],
    uniqueTechDetails: [
      {
        name: "義勇騎兵",
        nameEn: "Yeomen",
        effect: "步弓兵和矛兵系單位射程 +1；瞭望塔系建築攻擊 +2",
        note: "義勇弓箭手（Yeoman archer）一詞特指14至15世紀英格蘭與威爾斯的長弓步騎兵；「約曼」（yeoman）指自由平民出身、地位介於貴族仕紳與農奴之間的階層。英王愛德華一世大力推行源自威爾斯的長弓戰術，義勇弓箭手其後在英法百年戰爭中重創法軍，是英格蘭以有償短期兵役逐漸取代傳統封建騎士義務兵制的產物。",
      },
      {
        name: "戰狼號",
        nameEn: "Warwolf",
        effect: "巨型投石機能造成爆炸傷害且更加準確",
        note: "「戰狼」（Warwolf）是英王愛德華一世在蘇格蘭獨立戰爭期間所使用的巨型投石機，專為圍攻史特靈城堡（Stirling Castle）而打造，被視為中世紀已知體型最大、威力最強、也最著名的投石機。",
      },
    ],
    civBonuses: [
      "牧羊人工作速度 +25%",
      "城鎮中心從城堡時代開始木材費用 -50%",
      "步弓兵在城堡/帝王時代時射程 +1/+2",
    ],
    teamBonus: "射箭場工作速度 +10%",
  },
  {
    icon: "🌾",
    nameZh: "塞爾特人",
    nameEn: "Celts",
    civType: "步兵與攻城文明",
    region: "西歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "苔原突擊兵（Woad Raider）",
    uniqueTechs: "堡壘（Stronghold）、凱爾特狂怒（Furor Celtica）",
    desc: "攻城武器移動速度加快，步兵移動速度也有提升，獨有單位苔原突擊兵速度快、攻擊力高，是優秀的騷擾單位。",
    historicalBasis: [
      { nameZh: "中世紀愛爾蘭與蘇格蘭", nameEn: "Medieval Ireland & Scotland", period: "約 10–14 世紀", note: "文明對應中世紀的愛爾蘭與蘇格蘭，後裔即今日的蘇格蘭與愛爾蘭民族。約公元 1000 年布萊恩·博魯（Brian Boru）成為第一位統一愛爾蘭全境的「至高王」，1014 年愛爾蘭人於克朗塔夫之役擊敗都柏林的丹麥人（博魯本人陣亡）；蘇格蘭方面則有威廉·華勒斯（William Wallace，即電影《英雄本色》原型）於 1297 年史特靈橋之役贏得近乎獨立的蘇格蘭起義。由於代表對象主要是蘇格蘭人與愛爾蘭人（不含威爾斯），「蓋爾人（Gaels）」其實是更精確的名稱。" },
    ],
    iconTrivia: "決定版中塞爾特人的文明圖徽取材自凱爾特三曲紋（Triskelion），由三個相連的螺旋或曲腳構成，常見於凱爾特與愛爾蘭的古代藝術與宗教象徵中，與文明紋章所用的三重螺旋紋是不同的凱爾特符號。",
    watermarkTrivia:
      "決定版中塞爾特的文明紋章取材自三角紋（triquetra），這種三葉結圖案常見於凱爾特藝術與中世紀基督教裝飾中，與文明圖徽所用的三重螺旋紋是不同的凱爾特符號。",
    castleReference:
      "塞爾特人的專屬城堡是以蘇格蘭高地的艾琳多南城堡（Eilean Donan Castle）為原型，這座建於湖中小島上的城堡以連接陸地的石造拱橋著稱，另融入丹圖姆城堡（Duntulm Castle）重建樣貌的部分元素。",
    castlePrototypeNames: ["艾琳多南城堡 Eilean Donan Castle"],
    uniqueUnitDetails: [{ name: "菘藍武士", nameEn: "Woad Raider", effect: "步兵", note: "「菘藍」(woad) 是不列顛群島常見的一種植物，可萃取出藍色染料；根據遊戲設定，塞爾特戰士會在戰前以菘藍染料塗身，讓自己看起來更兇猛以震懾敵軍。中世紀英格蘭試圖征服愛爾蘭、威爾斯與蘇格蘭的塞爾特人時，塞爾特一方在正面對抗英格蘭重裝騎士上居於劣勢，因而發展出突襲英格蘭聚落、得手後迅速撤退的游擊戰術，遊戲手冊更將蘇格蘭的威廉·華勒斯稱為此類戰術的知名代表人物。不過這其實是一項時代錯置的設計：以菘藍塗身作戰其實是更早約一千年前皮克特人（Picts）的習俗，手冊將華勒斯描述為「菘藍武士」，也是受電影《英雄本色》(Braveheart) 形象影響、而非真實史料記載，史實上更貼近此兵種形象的應是愛爾蘭的克恩步兵或蓋洛格拉斯重裝傭兵。" }],
    uniqueTechDetails: [
      {
        name: "堡壘",
        nameEn: "Stronghold",
        effect: "城堡和瞭望塔系建築攻擊速度 +33%；城堡會治療半徑 7 格內的友方步兵",
        note: "「堡壘」（Stronghold）指涉的是中世紀蘇格蘭高地上塞爾特人所建的大量城堡與防禦工事；崎嶇地形加上堅固的城堡，長期抵禦英格蘭入侵，直到愛德華一世（Edward I，即「長脛王」Edward Longshanks）征服蘇格蘭為止。愛丁堡城堡（Edinburgh Castle）與凱爾拉維洛克城堡（Caerlaverock Castle）都是這類「堡壘」遺留至今的著名例子。",
      },
      {
        name: "塞爾特狂熱",
        nameEn: "Furor Celtica",
        effect: "攻城武器生命值 +40%",
        note: "「塞爾特狂熱」（Furor Celtica，即「凱爾特之怒」Celtic Fury）指古代不列顛塞爾特戰士以情緒起伏劇烈著稱的戰鬥風格：一旦被激怒便會陷入極端亢奮、令敵軍聞風喪膽的戰鬥狀態，但這股狂熱一旦被壓制住，也可能瞬間轉為潰散恐慌。此說法出自《世紀帝國II》官方手冊對塞爾特文明的描述，強調若將領能妥善引導這股狂熱，便能將其轉化為強大的戰力倍增器。",
      },
    ],
    civBonuses: [
      "伐木工工作速度 +15%",
      "塞爾特單位視線範圍內的牲畜不會被盜",
      "黑暗/封建/城堡/帝王時代步兵移動速度 +5/10/15/20%",
      "攻城武器攻擊速度 +25%",
    ],
    teamBonus: "攻城器製造所工作速度 +20%",
  },
  {
    icon: "🛡️",
    nameZh: "哥德人",
    nameEn: "Goths",
    civType: "步兵文明",
    region: "中歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "徒卒戰士（Huskarl）",
    uniqueTechs: "無政府狀態（Anarchy）、灌注（Perfusion）",
    desc: "步兵造價隨村民數量增加而遞減，人口上限額外提升，獨有單位徒卒戰士能抵抗弓箭攻擊，是剋制弓箭手的步兵。",
    historicalBasis: [
      { nameZh: "西哥德王國與東哥德王國", nameEn: "Visigothic & Ostrogothic Kingdoms", period: "羅馬帝國滅亡後，5–8 世紀", note: "文明代表中世紀早期日耳曼哥德部族與王國，主要以西哥德人（Visigoths）與東哥德人（Ostrogoths） 為原型。西羅馬帝國滅亡後，哥德人分裂為定居義大利的東哥德人，與定居後來的葡萄牙、西班牙地區的西哥德人。文明圖徽是一面繪有鷹紋的圓盾，設計取材自東、西哥德的紋章傳統。遊戲中哥德人是頂尖的步兵文明，步兵造價隨時代加深折扣，是文明步兵路線最具規模優勢的代表。" },
    ],
    iconTrivia:
      "哥德的文明圖徽是晚期古代到中世紀早期常見的圓盾，上面的老鷹圖案則參考了東哥德與西哥德文化的鷹形飾針。",
    watermarkTrivia:
      "哥德的文明紋章取材自「條板頭盔」（Spangenhelm），此頭盔源自斯基泰、薩爾馬提亞等伊朗語系游牧民族，隨民族大遷徙傳入西歐，至6世紀已成為哥德人、法蘭克人等日耳曼民族最普遍使用的頭盔款式。",
    castleReference:
      "哥德的專屬城堡以西哥德建築為本，結合三座伊比利半島建築的元素：巴紐斯德塞拉托的聖若翰洗者教堂（建於7世紀，是西班牙現存最古老的教堂之一）、奧維耶多的納蘭科聖瑪利亞教堂，以及瓦倫西亞的普拉德納達爾宮殿遺址。入口另近似克里米亞哥德人所建的曼古普要塞（Mangup）。",
    castlePrototypeNames: [
      "聖若翰洗者教堂 Church of San Juan Bautista",
      "納蘭科聖瑪利亞教堂 Santa María del Naranco",
      "普拉德納達爾宮殿 Pla de Nadal",
      "曼古普要塞（入口） Mangup Fortress",
    ],
    uniqueUnitDetails: [{ name: "哥德衛隊", nameEn: "Huskarl", effect: "步兵", note: "「哥德衛隊」(Huskarl) 一詞其實並非哥德語，而是源自古諾斯語(Old Norse)，字面意思是「家臣、家中之人」；哥德人所屬的日耳曼部族在中世紀早期衝擊西羅馬帝國、開啟「黑暗時代」之際，部落首領普遍豢養一批親信衛隊，以分享戰利品為條件換取其誓死效忠、隨時待命作戰。隨著時代演進，這類扈從逐漸被納入封建體系，成為領主的世襲家臣，改以領主賞賜的土地維生，取代早期單純依靠戰利品分潤的模式。有趣的是，「Huskarl」一詞後來也被古英語借用為「housecarl」，例如末代盎格魯撒克遜英王哈羅德二世麾下的親衛部隊，便曾於1066年的黑斯廷斯戰役中奮戰；遊戲中哥德衛隊配備的長劍與盾牌，倒確實是史實中哥德人的主要武裝。" }],
    uniqueTechDetails: [
      {
        name: "無政府狀態",
        nameEn: "Anarchy",
        effect: "可在兵營訓練哥德衛隊",
        note: "「無政府狀態（Anarchy）」原意指缺乏中央統治權威的社會狀態。維基百科對哥德文明的背景描述指出，哥德人的部落制度適合一個經常遷移、居無定所的社會，軍隊缺乏常設產業卻具高度組織彈性，能突然出現又迅速消失，這種缺乏中央集權常備體制、仰賴部落彈性動員的特色，正是此科技命名所呼應的意象。",
      },
      {
        name: "井噴",
        nameEn: "Perfusion",
        effect: "軍營工作速度 +100%",
        note: "「井噴（Perfusion）」原文是醫學術語，指體液（通常是血液）持續透過循環系統流向組織或器官的過程。維基百科指出，這個命名可能借用「穩定持續流動」的意象，比喻軍營如同血管一般，能穩定源源不絕地「輸送」出訓練完成的部隊。",
      },
    ],
    civBonuses: [
      "可立即研究織布技術",
      "獵人攜帶量 +15；被獵殺的動物持續時間延長 +20%",
      "黑暗/封建/城堡/帝王時代步兵費用 -15/20/25/30%",
      "封建/城堡/帝王時代步兵對建築物攻擊 +1/+2/+3",
      "帝王時代的人口空間 +10",
    ],
    teamBonus: "軍營工作速度 +20%",
  },
  {
    icon: "🏯",
    nameZh: "條頓人",
    nameEn: "Teutons",
    civType: "步兵與防禦文明",
    region: "中歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "條頓騎士（Teutonic Knight）",
    uniqueTechs: "鐵甲（Ironclad）、城垛（Crenellations）",
    desc: "修道院造價便宜、影響範圍更大，農場提供的食物較多，獨有單位條頓騎士護甲極高但移動緩慢，適合防守陣地。",
    historicalBasis: [
      { nameZh: "中世紀德意志／神聖羅馬帝國＋條頓騎士團", nameEn: "Medieval Germany / Holy Roman Empire + Teutonic Order", period: "中世紀盛期至晚期", note: "文明代表中世紀德意志地區與神聖羅馬帝國，並融合條頓騎士團（Teutonic Knights）與 利沃尼亞騎士團（Livonian Order）等中世紀天主教軍事修會的形象。獨有單位「條頓騎士（Teutonic Knight）」是遊戲中攻擊力最強的步兵單位，滿級具備 110 血量、21 攻擊、13 near／6 遠端裝甲，象徵這些重裝步兵修會騎士的戰場威名；文明整體走「慢而強」路線，缺乏移動速度升級，但攻守俱佳，攻城與防禦體系都很扎實。" },
    ],
    iconTrivia:
      "條頓的文明圖徽取材自12世紀神聖羅馬帝國皇帝亨利七世與路易四世所用的「帝國之鷹」（Reichsadler）。",
    watermarkTrivia:
      "條頓的文明紋章取材自「帝國寶球」（Reichsapfel），即神聖羅馬帝國皇帝加冕時使用的十字聖球，屬帝國御用寶器之一；決定版之前，此處圖案原是象徵世界之樹「尤克特拉希爾」（Yggdrasil）的風格化樹形圖案。",
    castleReference:
      "條頓人的專屬城堡造型近似英格蘭的羅徹斯特城堡（Rochester Castle），四座高塔搭配兩座矮塔與其間連橋的方正配置為其特徵；不過這個相似之處被認為相當出乎意料，因為該城堡與條頓騎士團並無歷史淵源。",
    castlePrototypeNames: ["羅徹斯特城堡 Rochester Castle"],
    uniqueUnitDetails: [{ name: "條頓騎士", nameEn: "Teutonic Knight", effect: "步兵", note: "「條頓騎士」(Teutonic Knight)原型取自歷史上的條頓騎士團(Teutonic Order)——十字軍東征全盛時期由德意志十字軍組成的一支武僧騎士團。他們後來放棄在東地中海的聖戰，轉而東進波羅的海地區，藉由征服將基督教傳入普魯士森林地帶，並興建大量城堡鞏固統治，建立的勢力一直延續到二十世紀初。遊戲中將條頓騎士設計成步兵而非史實中慣常的騎兵作戰，一般認為是為了遊戲性考量，避免與同樣代表重裝騎兵的「聖騎士」(Paladin)過於相似；其精英版頭盔造型則參考了中世紀德意志紋章與角盔（Horned helmet）藝術形象設計而成。" }],
    uniqueTechDetails: [
      {
        name: "鋼鐵甲",
        nameEn: "Ironclad",
        effect: "攻城武器近戰護甲 +4",
        note: "「Ironclad」（鐵甲艦）是通用的歷史軍事詞彙，泛指19世紀以鋼鐵裝甲包覆的軍艦；維基目前並未針對這項科技提供更具體的歷史考據段落，因此這裡僅能就詞彙本身的字面意義說明，而非引用特定史實事件。",
      },
      {
        name: "砲門垛口",
        nameEn: "Crenellations",
        effect: "城堡射程 +3，駐守的步兵能發射箭矢",
        note: "「Crenellation」是建築學用語，指城牆頂端呈鋸齒狀凹凸交錯的雉堞（城垛），是中世紀城堡防禦工事的典型特徵。維基引用《征服者》資料片手冊的敘述，指出條頓騎士團尤其擅長興建與運用城堡來控制周邊鄉間地區，呼應這項科技強化城堡與駐守步兵防禦力的設計。",
      },
    ],
    civBonuses: [
      "農田費用 -40%",
      "城鎮中心駐守量 +10；塔駐守量 +5",
      "軍營和馬廄單位在城堡/帝王時代近戰護甲 +1/+2",
      "僧侶治療射程 +100%",
      "「近射孔」，「草藥治療」免費",
    ],
    teamBonus: "單位更能抵抗招降",
  },
  {
    icon: "🔫",
    nameZh: "土耳其人",
    nameEn: "Turks",
    civType: "火藥文明",
    region: "中東",
    architecture: "中東建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "土耳其火槍兵（Janissary）",
    uniqueTechs: "西帕希（Sipahi）、火砲術（Artillery）",
    desc: "火藥單位攻擊力與生產速度都有加成，礦產資源採集量提升，獨有單位土耳其火槍兵是遠距離的精銳火槍手。",
    historicalBasis: [
      { nameZh: "烏古斯突厥系政權：塞爾柱、羅姆蘇丹國、鄂圖曼", nameEn: "Oghuz Turks — Seljuk Empire, Sultanate of Rum, Ottoman Empire", period: "11 世紀起", note: "文明代表波斯以西的突厥民族，源自烏古斯突厥，涵蓋塞爾柱帝國、羅姆蘇丹國與早期 鄂圖曼帝國等一系列突厥王朝。自《The Conquerors》與《The Forgotten》兩次資料片起，文明整體形象逐漸從單純的鄂圖曼帝國擴展為涵蓋塞爾柱與早期鄂圖曼的「突厥帝國」代表；《決定版》延續此設計方向。遊戲主打火藥兵種，獨有單位「土耳其火槍兵（Janissary，更強版的火槍兵）」與「西帕希（Sipahi，血量更高的騎射手）」皆直接取材自鄂圖曼軍事體系的核心兵種。" },
    ],
    iconTrivia:
      "土耳其的文明圖徽參考了鄂圖曼帝國時期多面旗幟的設計，例如魯米利亞省的旗幟，配色則取自君士坦丁堡海軍旗。",
    watermarkTrivia:
      "土耳其的文明紋章取材自13世紀羅姆蘇丹國所用的雙頭鷹紋章，與文明圖徽參考的鄂圖曼帝國旗幟屬於不同時期、不同政權的圖案。",
    castleReference:
      "土耳其的專屬城堡是以魯梅利堡壘（Rumelihisarı）為原型，這座要塞由鄂圖曼蘇丹穆罕默德二世於1452年在博斯普魯斯海峽歐洲側興建，用以封鎖海峽航道，為隔年攻取君士坦丁堡預作準備。",
    castlePrototypeNames: ["魯梅利堡壘 Rumelihisarı"],
    castleRealBuildings: [
      {
        nameZh: "魯梅利堡壘",
        nameEn: "Rumelihisarı",
        wikiTitle: "Rumelihisarı",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [{ name: "土耳其火槍兵", nameEn: "Janissary", effect: "火槍步兵", note: "「土耳其火槍兵」(Janissary，即新軍)是鄂圖曼土耳其(Ottoman Turks)著名的精銳部隊，最初多由童年即被擄走、依伊斯蘭教規訓練而成的奴隸兵組成，以頭戴白色特殊冠飾、隨軍樂行進聞名，曾參與攻陷君士坦丁堡的戰役，也曾兩度進逼馬爾他與維也納未果。新軍被視為歐洲史上第一支近代常備軍，其隨軍樂隊「梅赫特」(Mehter)更是現存最古老的軍樂傳統之一，深深影響了後世西方軍樂與莫札特、貝多芬等古典樂作曲家的創作。值得一提的是，遊戲中土耳其文明其實同時涵蓋歷史上的鄂圖曼與塞爾柱土耳其(Seljuk Turks)，而新軍蓄鬍的造型雖具識別度，卻與早期新軍禁止蓄鬍的史實不符，直到十六世紀末才逐漸改變。" }],
    uniqueTechDetails: [
      {
        name: "采邑騎兵",
        nameEn: "Sipahi",
        effect: "騎馬弓兵生命值 +20",
        note: "「采邑騎兵」(Sipahi，鄂圖曼土耳其語 سپاهی、波斯語 سپاهی)字面意為「騎兵」，原指塞爾柱（Seljuk）的重騎兵，後來幾乎泛指各類正規鄂圖曼騎兵，用以和阿金吉（Akıncı）、德利（Delü）等非正規騎兵區別；采邑騎兵傳統上身著鎖子甲，維基也提到此科技提升生命值的效果，可視為呼應了他們晉升後獲得較佳護甲防護的史實。",
      },
      {
        name: "砲兵",
        nameEn: "Artillery",
        effect: "火炮塔、火砲、火砲戰船射程 +2",
        note: "「砲兵」(Artillery)科技的史料說明取自《征服者》(The Conquerors)手冊：中世紀晚期，操作火砲等新式火器的多是受雇於出價最高者的專業砲手與傭兵，而掌控通往東方重要貿易路線的鄂圖曼土耳其人常是這些傭兵的僱主，因此累積了豐富的火器實戰經驗，並曾用於攻打君士坦丁堡等基督教堡壘。",
      },
    ],
    civBonuses: [
      "金礦工工作速度 +25%",
      "偵察騎兵系單位遠距護甲 +1 及升級免費",
      "化學免費；火藥科技成本 -50%",
      "火藥單位 +25% 生命值",
    ],
    teamBonus: "火藥單位訓練速度 +25%",
  },
  {
    icon: "🛶",
    nameZh: "維京人",
    nameEn: "Vikings",
    civType: "步兵與海軍文明",
    region: "北歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "狂戰士（Berserk）／龍船（Longboat）",
    uniqueTechs: "酋長制（Chieftains）、博格斯維加爾（Bogsveigar）",
    desc: "步兵不需要消耗食物、船隻造價也較便宜，獨有單位狂戰士能自動回復生命值，龍船則是攻擊速度極快的戰船。",
    historicalBasis: [
      { nameZh: "維京時代的斯堪地那維亞", nameEn: "Scandinavia in the Viking Age", period: "約 8–11 世紀", note: "文明對應維京時代的挪威、瑞典、丹麥三國，而非單一政權。遊戲主打步兵與海軍——戰船造價減免、獨有單位「狂戰士（Berserk）」能自我回血，文明圖徽取材自維京文化中的烏鴉旗（Raven Banner）。隨後加入的《The Viking Sagas》資料片會再拆出「丹麥人（Danes，對應中世紀丹麥王國）」與「瓦蘭吉人（Varangians，對應遷往斯拉夫地區經商、並在拜占庭帝國擔任僱傭兵的瑞典裔維京人）」兩個新文明，但不會取代既有的維京人。" },
    ],
    iconTrivia: "決定版中維京人的文明圖徽取材自「渡鴉旗」（Raven Banner）。渡鴉旗是中世紀北歐維京人常用的戰旗，相傳與北歐神話主神奧丁（Odin）身邊的雙渡鴉使者有關，是維京戰士出征時的重要象徵。",
    watermarkTrivia:
      "維京的文明紋章取材自「維格維希爾」（Vegvísir），這是源自冰島赫爾德手抄本的北歐魔法羅盤符文，相傳能助持有者在惡劣天候中辨明方向；決定版之前，此處圖案類似希臘神話中的海神特里頓（Triton）。",
    castleReference:
      "維京的專屬城堡主塔近似瑞典布胡斯要塞（Bohus Fortress）的塔樓——該要塞實際興建於維京時代結束之後；屋頂、雕花山牆與各式木雕裝飾則廣泛取材自斯堪地那維亞的木板教堂與長屋，例如丹麥萊爾（Lejre）的重建王廳。",
    castlePrototypeNames: ["布胡斯要塞 Bohus Fortress"],
    uniqueUnitDetails: [
      { name: "狂戰士", nameEn: "Berserk", effect: "步兵", note: "「狂戰士」(Berserk／Berserker)一詞用來稱呼維京(Viking)戰士中一種傳說中會在戰鬥中陷入瘋狂、彷彿感受不到痛苦與恐懼的狂暴狀態；八世紀末起，來自斯堪地那維亞(Scandinavia)的維京海盜席捲北歐沿海地區，其兇猛善戰的名聲一度抵銷了查理曼大帝統一北歐、重建文明的成果。相傳這類狂戰士作戰時反而穿著極少盔甲，僅披熊皮或狼皮上陣，藉由自我催眠般的狂亂狀態彌補防禦的不足，在迷信盛行的年代格外令敵軍膽寒。遊戲中狂戰士配戴的牛角頭盔其實並非維京戰士的實際裝束，而僅在宗教儀式中使用，如此設計應是為了提升角色辨識度。" },
      { name: "大艇", nameEn: "Longboat", effect: "戰艦", note: "「大艇」(Longboat)重現了九至十一世紀讓歐洲沿海居民聞風喪膽的維京長船——船身狹長、吃水極淺，僅靠船槳與單一方形風帆推進，卻出乎意料地適合遠洋航行，甚至能直接駛入淺水區擱淺登陸，使維京人得以突襲幾乎任何海岸與河口聚落，唯有高聳峭壁或多岩礁海岸才算安全。值得一提的是，英文中精確的史實用詞應為「longship」，而「longboat」其實是十六世紀左右才出現、與之無關的另一種小型船艇，遊戲採用後者可能只是約定俗成的命名。遊戲中大艇研發「乾塢」(Dry Dock)科技後速度可達1.77，是所有獨有單位中移動最快者，呼應了史實中維京長船以機動性見長、來去如風的突襲戰術。" },
    ],
    uniqueTechDetails: [
      {
        name: "酋長",
        nameEn: "Chieftains",
        effect: "步兵對抗騎兵攻擊 +5、對抗駱駝單位 +4；擊敗村民、貿易單位和僧侶時產生黃金 +5",
        note: "「Chieftain」（酋長、首領）是對維京時代斯堪地那維亞部落或戰團領袖的泛稱，這類人物通常憑藉血緣、戰功或財富取得威望，率眾出征、劫掠或殖民海外；這項科技的命名並未指涉特定歷史人物或事件，而是借用這個具代表性的維京領袖稱謂本身。",
      },
      {
        name: "狂暴戰士幫",
        nameEn: "Bogsveigar",
        effect: "弓兵系單位和大艇攻擊 +1",
        note: "「Bogsveigar」在古諾斯語中意為「彎弓者」（Bow Swayer），即「弓箭手」之意。維京人在通俗文化中常與斧、劍等近戰武器聯繫在一起，但文獻、圖像與考古證據顯示弓箭在中世紀早期斯堪地那維亞人的戰事中其實扮演重要角色——例如丹麥海澤比（Hedeby）出土的維京墓葬中，即發現以紫杉木製成、長逾190公分的長弓，推估拉力可達約45公斤。",
      },
    ],
    civBonuses: [
      "獨輪推車、手推車免費",
      "封建時代開始步兵生命值 +20%",
      "封建/城堡/帝王時代戰艦費用 -10/15/20%",
    ],
    teamBonus: "碼頭費用 -15%",
  },
  {
    icon: "🏹",
    nameZh: "蒙古人",
    nameEn: "Mongols",
    civType: "馬騎弓兵文明",
    region: "中亞",
    architecture: "中亞建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "蒙古騎射手（Mangudai）",
    uniqueTechs: "遊牧民（Nomads）、操練（Drill）",
    desc: "騎乘單位視野加大、狩獵效率提升，獨有單位蒙古騎射手是移動速度極快、擅長打帶跑的騎射手。",
    historicalBasis: [
      {
        nameZh: "蒙古帝國（成吉思汗時期）",
        nameEn: "Mongol Empire under Genghis Khan",
        period: "1206 年建國起",
        note: "成吉思汗於 1206 年統一北亞遊牧部落後建立。",
      },
      {
        nameZh: "元朝",
        nameEn: "Yuan dynasty",
        period: "1271–1368 年",
        note: "成吉思汗之孫忽必烈於 1279 年完成滅宋後建立，是蒙古帝國在中國的延續。",
      },
    ],
    iconTrivia:
      "蒙古的文明圖徽取材自「索永布」符號，這個符號同樣出現在現今的蒙古國國旗上；蒙古與法蘭克（在《世紀帝國II》中代表法國）是系列作中唯二每一代圖徽都維持一致的文明。",
    watermarkTrivia:
      "蒙古的文明紋章取材自「纛」（tug，又稱sulde），是頂端環繞馬尾毛的旗桿，為蒙古帝國及其他草原游牧民族的軍旗，黑纛用於戰時、白纛用於承平時期；在《帝王世紀》版本中，此處圖案原為刻有阿拉伯文書法的印璽。",
    castleReference:
      "蒙古的專屬城堡取材自蒙古帝國的都城宮殿，但確切原型尚無定論——可能是窩闊台於1235年營建的哈拉和林（Karakorum），也可能是元朝大都（汗八里）的宮殿。兩者相隔約一個世代、建築風格差異不小，因此此處不指定單一原型。",
    castlePrototypeNames: [
      "哈拉和林 Karakorum",
      "元大都（汗八里）宮殿 Yuan Dadu (Khanbaliq) Palaces",
      "索永布 Soyombo",
    ],
    castleRealBuildings: [
      {
        nameZh: "哈拉和林",
        nameEn: "Karakorum",
        wikiTitle: "哈拉和林",
      },
      {
        nameZh: "元大都（汗八里）宮殿",
        nameEn: "Yuan Dadu (Khanbaliq) Palaces",
        wikiTitle: "元大都",
      },
      {
        nameZh: "索永布",
        nameEn: "Soyombo",
        wikiTitle: "索永布",
      },
    ],
    uniqueUnitDetails: [{ name: "蒙古突騎", nameEn: "Mangudai", effect: "馬騎弓兵", note: "「蒙古突騎」(Mangudai)取名自蒙古語「忙兀惕」(Manghud)，指與成吉思汗所屬乞顏部(Kiyad)關係密切的一支蒙古部族，歷史上的蒙兀台正是蒙古大軍中擔任先鋒的精銳騎射部隊。成吉思汗統一蒙古諸部後率軍西征，戰線遠達地中海與中歐，其軍隊之所以所向披靡，關鍵便在於能在馬背上開弓射箭的騎射戰術：蒙兀台擅長以佯退誘敵、消耗敵方騎兵體力後再回身放箭殲滅，讓行動較慢的敵軍在幾乎零風險的距離外被逐步消滅、瓦解士氣。不過蒙古大軍高度仰賴強勢領袖維繫向心力，成吉思汗與後繼可汗相繼辭世後，帝國便因內部派系傾軋而逐漸分裂。" }],
    uniqueTechDetails: [
      {
        name: "游牧",
        nameEn: "Nomads",
        effect: "失去居住房舍不會減少人口空間",
        note: "這項科技的名稱直接取自「游牧民」（nomads）一詞，呼應蒙古人傳統的游牧生活方式：依水草而居、一年數度遷徙，居住於可在30至60分鐘內快速搭建拆卸的圓形毛氈帳篷「蒙古包」（ger，突厥語稱 yurt），這種生活型態也使他們難以長期囤積糧食或其他物資。",
      },
      {
        name: "操練",
        nameEn: "Drill",
        effect: "攻城器製造所單位移動速度 +50%",
        note: "「Drill」在英文中泛指軍事「操練」。維基頁面引用《征服者》遊戲手冊指出，蒙古人強盛的祕訣之一在於高度的軍紀與操練：相較於當時擁有複雜階級制度與傳統的「文明」軍隊，蒙古人以長時間在草原與獵場上的反覆演練取而代之，造就了令對手震驚的行軍與作戰速度；不過這更多是對蒙古軍事文化的概括描述，而非「Drill」一詞本身的特定歷史考據。",
      },
    ],
    civBonuses: [
      "獵人工作速度 +40%",
      "騎馬弓兵攻擊速度 +25%",
      "偵察騎兵系與草原長矛騎兵在城堡/帝王時代生命值 +20/30%",
    ],
    teamBonus: "偵察騎兵系單位視野 +2",
  },
  {
    icon: "🐎",
    nameZh: "匈奴人",
    nameEn: "Huns",
    civType: "騎兵文明",
    region: "中亞",
    architecture: "中亞建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "塔爾坎（Tarkan）",
    uniqueTechs: "掠奪者（Marauders）、無神論（Atheism）",
    desc: "不需要建造房屋即可提升人口上限，獨有單位塔爾坎能對建築造成大量額外傷害，適合快速突襲敵方經濟建設。",
    historicalBasis: [
      { nameZh: "匈人帝國（阿提拉時期）", nameEn: "Hunnic Empire under Attila", period: "434–453 年", note: "文明對應由阿提拉（Attila，406–453）統治的匈人帝國——阿提拉自 434 年起為匈人共主，直至 453 年去世。遊戲以早期騎兵騷擾與快攻為特色，是遊戲少數能升級到頂級帕拉丁騎兵的騎兵文明，獨有單位「塔爾坎（Tarkan）」擅長破壞防禦建築；文明專屬戰役《Attila the Hun》即以其本人為主角。" },
    ],
    iconTrivia:
      "匈奴的文明圖徽其實沒有確切的歷史依據，因為匈奴人幾乎完全從歷史中消失，沒有留下任何文化痕跡可供參考。",
    watermarkTrivia:
      "匈奴的文明紋章很可能描繪的是匈牙利傳說中的神鳥「圖魯爾」（Turul）；有說法認為馬扎爾人（匈牙利人的祖先）是匈奴人的後裔，根據《匈人與匈牙利人的事蹟》（Gesta Hunnorum et Hungarorum）記載，阿提拉的盾牌上也裝飾著圖魯爾的圖案。",
    castleReference:
      "匈奴的專屬城堡沒有對應的真實古蹟，而是一組概念設計：在羅馬石造要塞的殘構上加蓋羅馬軍營式的木造工事，屋頂鋪設日耳曼常見的茅草，頂端再冠上取自蒙古包的圓形結構，呼應匈人佔用並改造羅馬邊防遺構的歷史形象。",
    uniqueUnitDetails: [{ name: "答剌罕騎兵", nameEn: "Tarkan", effect: "騎兵", note: "「答剌罕」(Tarkan)一詞源自突厥語「tarqān」，原意近似「匠人、享有免稅特權者」，與蒙古語「答剌罕」(Darqan)同源，是突厥、蒙古乃至部分伊朗語系游牧民族共通使用的尊貴頭銜，匈人與後來的蒙古軍隊中驍勇善戰的英雄人物皆可冠以此名。遊戲設定（引用自《The Conquerors》說明書）指出，匈人是最早大量使用馬鐙的民族之一，得以在馬背上穩定身形以長矛衝鋒，將人馬合一的衝擊力完整傳遞到矛尖，進而迫使羅馬軍團加重騎兵比例、甚至雇用蠻族騎兵為傭兵；不過這項「匈人發明馬鐙」的說法其實缺乏文獻與考古證據支持，普遍被認為只是遊戲的簡化敘事。答剌罕騎兵代表匈人麾下最精銳的輕騎兵，以急襲、快速撤退見長，機動性極佳卻也因此在正面近戰中不敵重裝騎兵。" }],
    uniqueTechDetails: [
      {
        name: "掠奪者",
        nameEn: "Marauders",
        effect: "可以在馬廄訓練答剌罕騎兵",
        note: "「掠奪者」（Marauders）一詞呼應了古代作家如約達尼斯（Jordanes，6世紀）與阿米阿努斯・馬爾切利努斯（Ammianus Marcellinus，4世紀）筆下對匈人的描述——他們將匈人描繪成野蠻嗜殺的劫掠者，例如約達尼斯記載阿提拉麾下軍隊攻陷阿奎萊亞（Aquileia）後大肆劫掠、破壞城市的情景，反映了羅馬世界對游牧民族匈人的刻板印象。",
      },
      {
        name: "無神論",
        nameEn: "Atheism",
        effect: "敵方聖物資源產生 -50%；世界奇觀與生物勝利需要 +100 年",
        note: "「無神論」（Atheism）呼應了古羅馬人對匈人信仰型態的描述：由於匈人不信奉羅馬人熟悉的體制化宗教，羅馬人一度視其近乎不具人性；身為游牧民族，匈人也不受成文的宗教與社會秩序戒律拘束，較不重視紀念性建築與文物，而更專注於當下的生存與征戰。",
      },
    ],
    civBonuses: [
      "不需要居住房舍，但開始時木材 -100",
      "城堡/帝王時代馬弓騎兵的成本 -10/20%",
      "巨型投石機對單位和小型目標的命中率更高",
      "在遊牧地圖上，第一座城鎮中心會產生偵察騎兵",
    ],
    teamBonus: "馬廄工作速度 +20%",
  },
  {
    icon: "🛡️",
    nameZh: "朝鮮人",
    nameEn: "Koreans",
    civType: "防禦與海軍文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "戰車弩（War Wagon）",
    uniqueTechs: "邑城（Eupseong）、神機箭（Shinkichon）",
    desc: "瞭望塔與城堡的攻擊範圍加大，獨有單位戰車弩是移動速度快、生命值高的攻城單位，能有效清理敵方步兵與弓兵。",
    historicalBasis: [
      { nameZh: "統一新羅、高麗、朝鮮王朝", nameEn: "United Silla, Goryeo & Joseon", period: "7–19 世紀", note: "文明對應朝鮮半島歷代中世紀王朝，涵蓋統一新羅、高麗與朝鮮王朝。李成桂（Yi Seong-gye， 1335–1408）是朝鮮王朝的開國君主「朝鮮太祖」，其王朝上承高麗時代。《決定版》後續更新將文明重心進一步調整至朝鮮王朝時期火藥兵器的自主研發，對應化學家崔茂宣（Choi Mu-seon）的貢獻—— 包括「火車（Hwacha，可一次齊射多支火箭的攻城武器）」的加入，以及龜船（Turtle Ship）機制的重新設計。文明圖徽取材自朝鮮版本的陰陽符號「太極（Taegeuk）」。" },
    ],
    iconTrivia:
      "朝鮮的文明圖徽取材自「太極」，也就是韓式陰陽符號；《羅馬歸來》資料片中的朝鮮文明也使用了同樣的圖案。",
    watermarkTrivia:
      "朝鮮的文明紋章取材自韓國民間畫（Minhwa）中的「鵲虎圖」題材，描繪老虎與喜鵲相對的構圖，是朝鮮王朝時期常見、帶有辟邪祈福意涵的民俗畫風格。",
    castleReference:
      "朝鮮的城堡外觀近似建於18世紀末、朝鮮正祖時期的水原華城；由於水原華城真正建成的年代其實晚於遊戲設定的中世紀，這項設計也被認為是刻意的時代錯置。",
    castlePrototypeNames: ["水原華城"],
    castleRealBuildings: [
      { nameZh: "水原華城", nameEn: "Hwaseong Fortress", wikiTitle: "水原華城", wikiLang: "zh" },
    ],
    uniqueUnitDetails: [
      { name: "馬戰車", nameEn: "War Wagon", effect: "馬弓騎兵", note: "「馬戰車」(War Wagon)靈感取材自高麗王朝——當時高麗四面受敵，北有蒙古等游牧民族、西有中國、又常遭海盜侵擾，史料透露高麗人可能是最早在戰場上運用火箭與某種戰車的民族之一，能將成列的戰車佈署成臨時防禦工事，抵禦騎兵衝鋒，弓兵則可藏身車後掩護射擊。根據遊戲設計師Sandy Petersen的說法，他當年查閱資料時看到「朝鮮軍隊用馬車拖曳會發射箭矢的火砲」的零星記載，便直接借用西部片《The War Wagon》為其命名，團隊也未深究其史實根據；他事後對這段來歷感到心虛，因而刻意賦予馬戰車「馬弓騎兵」的科技分類，使其升級成本偏高以限制過度使用。遊戲中馬戰車的造型其實更接近設計靈感來源「火車」(Hwacha，火箭砲車)，但史實中的火車必須固定不動操作，與遊戲中機動性極高的馬戰車有所出入，Definitive Edition後來另外加入「火箭砲車」(Rocket Cart)一單位來還原這項武器。" },
      { name: "龜甲船", nameEn: "Turtle Ship", effect: "戰艦", note: "「龜甲船」(Turtle Ship／거북선)是朝鮮名將李舜臣(Yi Sun-shin)麾下的傳奇戰艦，被視為史上最早的裝甲軍艦之一。1592年日本發動侵朝戰爭（壬辰倭亂），朝鮮與明朝的存亡繫於能否截斷日軍海上補給線，李舜臣憑藉龜甲船在朝鮮南部海域兩度重創日軍水師：船身以槳推進、船頂與船舷覆蓋圓弧形裝甲，形似烏龜背甲，兩側開有砲口，箭矢多半直接滑開，也讓日軍難以強行登船，未裝甲的敵艦則會被艦砲逐一擊毀。史實中的龜甲船其實兼用槳與帆，速度並不遲緩，李舜臣更曾發展出「衝撞戰術」，先以速度優勢逼近敵艦近距離開砲削弱船體結構，再乘勢撞擊要害處將其擊沉；船首的龍頭裝置則設計用來噴出硫磺煙霧，兼具偽裝、恫嚇與毒煙攻擊敵方船員的功能，可惜受限於當時技術，僅能在順風時發揮效果。" },
    ],
    uniqueTechDetails: [
      {
        name: "邑城",
        nameEn: "Eupseong",
        effect: "瞭望台系 +2 射程",
        note: "邑城（읍성／Eupseong）字面意思是「城市要塞」，指朝鮮半島自三國時代以來發展出的獨特地方城郭傳統，韓國境內至今已發現近2,400處山城遺址。此科技即以這種朝鮮傳統城郭形式命名，呼應其強化城塞類建築（瞭望塔、城堡）射程的效果。",
      },
      {
        name: "神機箭",
        nameEn: "Shinkichon",
        effect: "火箭車與龜甲船 +1 射程, 發射額外投射物",
        note: "神機箭（신기전／Shinkichon）是朝鮮王朝（1392–1897）時期使用的一種火箭推進式火箭，屬於高麗、朝鮮火器發展的產物；史書記載高麗王朝可能是最早將火藥應用於火箭與火砲的勢力之一。這類火箭常由被稱為「火車」（Hwacha）的多管發射器一次齊射上百支神機箭。",
      },
    ],
    civBonuses: [
      "石礦工工作速度 +20%",
      "遠程士兵與步兵減少 50% 木材成本",
      "弓兵護甲與箭塔免費升級 (火炮塔需要化學)",
      "戰船減少 20% 木材成本",
    ],
    teamBonus: "村民 +3 視野",
  },
  {
    icon: "🔫",
    nameZh: "西班牙人",
    nameEn: "Spanish",
    civType: "火藥與僧侶文明",
    region: "西南歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "征服者（Conquistador）",
    uniqueTechs: "宗教裁判所（Inquisition）、至尊制度（Supremacy）",
    desc: "火藥單位生產速度加快，運輸船容量也較大，獨有單位征服者是能騎馬移動的遠程火槍手，機動性極佳。",
    historicalBasis: [
      { nameZh: "卡斯提亞與亞拉岡合併（西班牙統一）", nameEn: "Union of Castile & Aragon", period: "1469 年聯姻，1492 年統一", note: "文明以 1492 年卡斯提亞與亞拉岡王室聯合、完成西班牙統一的西班牙帝國為原型。1469 年 卡斯提亞的伊莎貝拉一世（Isabella I，1451–1504）與亞拉岡的斐迪南二世（Ferdinand II） 聯姻，統一了原本互相競爭的兩大天主教王國，也預示了穆斯林治下伊比利政權的終結。伊莎貝拉女王本人以資助哥倫布遠征聞名，直接開啟歐洲的美洲殖民時代。遊戲中西班牙人以強大的帝國時代軍隊與海軍為特色，科技樹橫跨多元兵種（與馬利、中國、拜占庭並列「混合型」文明），但弓箭手線無法升級為十字弓手，是遊戲中僅有的兩個特例之一。" },
    ],
    iconTrivia:
      "決定版中西班牙人的文明圖徽取材自卡斯提亞王國（Crown of Castile）的紋章，結合了萊昂（Leon）與卡斯提亞（Castile）兩個王國的圖案元素。",
    watermarkTrivia:
      "西班牙的文明紋章取材自「莫里恩盔」（morion helmet），是16世紀西班牙征服者常見的頭盔樣式，同時也是《征服者》資料片的圖示；決定版之前，此處圖案取自萊昂王國紋章上的獅子。",
    castleReference:
      "西班牙的專屬城堡是以卡斯提亞梅迪納德爾坎波的拉莫塔城堡（Castillo de La Mota）為原型，這座紅磚砌成的要塞以高聳的主堡塔樓與雙重城牆聞名，是伊比利半島晚期中世紀軍事建築的代表。",
    castlePrototypeNames: ["拉莫塔城堡 Castillo de La Mota"],
    castleRealBuildings: [
      {
        nameZh: "拉莫塔城堡",
        nameEn: "La Mota Castle",
        wikiTitle: "La Mota Castle (Medina del Campo)",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [
      { name: "西班牙征服者", nameEn: "Conquistador", effect: "騎馬火槍手", note: "「西班牙征服者」(Conquistador)一詞泛指前往新大陸尋求財富與功名的西班牙冒險家，成員多半是失勢貴族子弟或無業軍人，憑藉鋼鐵刀劍、火器與騎兵優勢，在裝備懸殊的情況下屢屢壓制當地原住民；對從未見過馬匹的原住民而言，人馬合一的騎兵甚至一度被誤認為某種半人半獸的異形生物。在歐洲傳入的疫病大幅削弱原住民人口，加上善用當地部族之間的敵對關係結盟借力，區區數百人的西班牙遠征軍便相繼征服了阿茲特克(Aztec)與印加(Inca)兩大美洲文明，寫下史上以寡擊眾的著名征服史例。" },
      { name: "傳教士", nameEn: "Missionary", effect: "騎馬僧侶", note: "「傳教士」(Missionary)呼應了哥倫布發現新大陸後，西班牙、葡萄牙等歐洲國家陸續派遣修士深入美洲，企圖將龐大的原住民人口帶入基督教信仰的歷史。傳教工作要求極強的信仰、體魄與毅力，修士們經常獨自深入語言、文化截然不同的異域，許多人最終因遭原住民視為疾病與征服者的一部分而受盡折磨甚至喪命。遊戲中「傳教士」相較於一般「僧侶」(Monk)其實更貼近史實命名——傳教士的本義正是「被派往異地宣揚基督信仰之人」，恰如其在遊戲中負責策反敵方單位的角色定位；成就「意料之外」(Unexpected，以西班牙傳教士策反滿100個單位解鎖)則是向英國喜劇團體「蒙提·派森」(Monty Python)著名短劇《西班牙宗教裁判所》致敬的彩蛋。" },
    ],
    uniqueTechDetails: [
      {
        name: "異端審判",
        nameEn: "Inquisition",
        effect: "僧侶和傳教士招降速度提升；傳教士射程 +1",
        note: "「異端審判（Inquisition）」指天主教會內部設立、用以打擊異端的機構「宗教裁判所」，最初於12世紀末設立以鎮壓卡特里派（Cathars）與瓦勒度派（Waldensians），15世紀末至16世紀初新教興起後，該機構在反宗教改革運動中扮演重要角色，於中世紀的法國、卡斯提亞、亞拉岡、葡萄牙及義大利諸邦皆十分活躍。",
      },
      {
        name: "霸權",
        nameEn: "Supremacy",
        effect: "村民生命值 +40、攻擊 +6，+2 近戰護甲/遠程護甲",
        note: "「霸權（Supremacy）」是較為通用的字詞，維基百科並未特別考據此命名典故。其「History」段落引用《The Conquerors》遊戲手冊，描述中世紀收復失地運動（Reconquista）期間，西班牙半島長年是基督教諸國與伊斯蘭勢力的戰場，當地農民因而往往也兼具戰士身分，此背景與科技「強化村民戰鬥力」的設計精神相呼應，但並非「Supremacy」一詞本身的專門考據來源。",
      },
    ],
    civBonuses: [
      "建築工工作速度 +30%",
      "每項科技研究獲得 +20 黃金",
      "兵工廠升級不需要黃金",
      "火藥單位攻擊速度 +18%",
      "火砲戰船對移動目標的命中率更高",
    ],
    teamBonus: "貿易單位產生黃金速度 +25%",
  },
  {
    icon: "🦙",
    nameZh: "印加人",
    nameEn: "Incas",
    civType: "步兵文明",
    region: "南美洲",
    architecture: "美洲建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "卡馬約克戰士（Kamayuk）",
    uniqueTechs: "安地斯投石索（Andean Sling）、纖維盾牌（Fabric Shields）",
    desc: "建築不需鋪路即可興建，村民生命值也較高，獨有單位卡馬約克戰士是能有效對抗騎兵的長矛型步兵。",
    historicalBasis: [
      { nameZh: "印加帝國", nameEn: "Inca Empire", period: "1438–1533 年", note: "文明以安地斯山脈的印加帝國為原型，是南美洲史上疆域最大的前哥倫布政權，統治期僅約百年即因西班牙征服而瓦解。遊戲中印加人被歸類為步兵文明，經濟加成（房屋／聚落多提供人口空間、建築省石材）呼應印加人擅長山地石造建築與梯田農業的特色，隊伍加成「免費駱馬」則對應安地斯高原以駱馬作為馱獸與資源的傳統。" },
    ],
    iconTrivia:
      "印加的文明圖徽取材自印加盾牌「瓦爾坎卡」（hualcanca），投石兵、精銳查姆比戰士與瓜查戰士使用的也是同款盾牌。",
    watermarkTrivia:
      "印加的文明紋章取自印加神話中的創世神「維拉科查」（Viracocha），祂在安地斯地區的印加信仰中被視為創造天地萬物與人類的至高神祇，與圖徽所用的瓦爾坎卡盾牌是完全不同的圖像。",
    castleReference:
      "印加的專屬城堡以太陽神殿為主體，並結合馬丘比丘的因蒂瓦塔納（Intihuatana）日晷祭壇，以及喬克基勞（Choquequirao）遺址的白石駱馬鑲嵌。",
    castlePrototypeNames: [
      "太陽神殿 Temple of the Sun",
      "因蒂瓦塔納祭壇（馬丘比丘） Intihuatana, Machu Picchu",
      "白石駱馬鑲嵌（喬克基勞） White Stone Llamas, Choquequirao",
    ],
    uniqueUnitDetails: [{ name: "槍隊長", nameEn: "Kamayuk", effect: "步兵", note: "「槍隊長」(Kamayuk)取自印加語「kamayuq」，指印加軍隊中統率投石兵、弓箭手等基層士兵的下級軍官；地位較低的卡馬尤克通常吹奏海螺號角或擊鼓助陣，並依階級冠上「Choru」、「Pachac」等頭銜前綴，唯有最高階者才單純以「卡馬尤克」稱之，中文譯名「槍隊長」即呼應其軍中指揮官的身分。遊戲中槍隊長雖以近戰姿態揮舞長矛，實際造成的卻是遠距離傷害，且與同樣具備此特性的其他單位不同，它並未使用任何實體投射物來表現這項效果，是遊戲機制上頗為特殊的一項設計。" }],
    uniqueTechDetails: [
      {
        name: "安地斯彈弓",
        nameEn: "Andean Sling",
        effect: "矛兵與投石手無最小射程；投石手攻擊力 +1",
        note: "安地斯投石索（huaraca）是印加帝國等安地斯文明傳統製作的編織羊駝毛投石器，纖細而帶有長縫的兜袋，除用於放牧時驅趕駱馬，也是狩獵與戰爭工具；印加人在抵抗西班牙征服者時大量使用投石索，據記載其威力甚至能打斷刀劍、擊倒馬匹。",
      },
      {
        name: "織物護盾",
        nameEn: "Fabric Shields",
        effect: "槍隊長、投石手與贊皮戰士 +1 近戰護甲/+1 遠程護甲",
        note: "這項科技的命名源自印加盾牌「hualcanca」——以輕質木材為底、外覆皮革並鑲有布質（棉或駱馬毛）滾邊與流蘇的盾牌，能在不犧牲士兵機動性的前提下防護腿部免受投射武器傷害；科技在《決定版》前舊名「Couriers」，則是取自印加信使「查斯基」（chasqui）擅長長途快速傳訊奔跑的典故。",
      },
    ],
    civBonuses: [
      "居住房舍與市鎮中心 +5 人口空間",
      "建築 -15% 石材成本",
      "軍事單位在黑暗/封建/城堡/帝王時代食物成本 -15/20/25/30%",
      "從城堡時代開始，村民受兵工廠步兵升級影響",
    ],
    teamBonus: "開場獲得一隻免費的羊駝",
  },
  {
    icon: "🐘",
    nameZh: "印度斯坦",
    nameEn: "Hindustanis",
    civType: "駱駝與火藥文明",
    region: "南亞",
    architecture: "南亞建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "古拉姆（Ghulam）／帝王駱駝騎兵（Imperial Camel Rider）",
    uniqueTechs: "大幹道（Grand Trunk Road）、沙塔格尼（Shatagni）",
    desc: "各項科技造價普遍較低，獨有單位古拉姆是能刺穿多個目標、專剋弓箭手的步兵，並可用帝王駱駝騎兵科技將重駱駝騎兵升級為生命值與攻擊力更高的版本。",
    historicalBasis: [
      { nameZh: "蒙兀兒帝國、德里蘇丹國與波斯化突厥王朝", nameEn: "Mughal Empire, Delhi Sultanate, Ghaznavid & Ghurid dynasties", period: "10–19 世紀", note: "原「印度人（Indians）」隨《Dynasties of India》資料片拆分出孟加拉、達羅毗荼、瞿折羅三個獨立文明後，剩餘部分改名為「印度斯坦（Hindustanis）」，代表印度北部與阿富汗、巴基斯坦一帶波斯化程度較高的穆斯林蘇丹國，包括蒙兀兒帝國、德里蘇丹國、馬木路克王朝、加茲尼王朝與古爾王朝，涵蓋旁遮普人、普什圖人等多個族群。由於代表的是採用草原遊牧戰術的波斯化突厥王朝，印度斯坦是唯一擁有騎射手（而非象弓手）的印度系文明；介面圖像是取材自蒙兀兒帝國旗幟的「獅子與太陽」圖案。" },
    ],
    iconTrivia:
      "印度斯坦的文明圖徽是一面圓盾，上面繪有伊斯蘭教中象徵吉祥的「耶路撒冷八角星」，這個圖案衍生自魯卜勒欣符號（同樣出現在薩拉森的圖徽上）。獨有單位古拉姆的盾牌造型也與這個文明圖徽相似。",
    watermarkTrivia:
      "印度斯坦的文明紋章取自蒙兀兒帝國旗幟上的「獅與太陽」圖案——一頭雄獅立於旭日之前，象徵蒙兀兒（《阿克巴之書》中稱為「印度斯坦」）的王權，與圖徽所用的耶路撒冷八角星圓盾為不同圖像。",
    castleReference:
      "印度斯坦的專屬城堡似乎混合了德里數座城堡的元素，維基並未指明是哪幾座，也沒有指定單一原型。",
    uniqueUnitDetails: [
      { name: "古拉姆", nameEn: "Ghulam", effect: "步兵", note: "「古拉姆」(Ghulam，阿拉伯語غُلَام，字面意為「奴僕」)泛指伊斯蘭世界軍隊中大量任用的奴隸兵或傭兵，這些戰士多半是征服地區或邊境戰爭中被俘的戰俘，尤以中亞突厥民族與高加索地區的俘虜為主，他們往往以團體形式作戰並索取優渥報酬；德里蘇丹國(Delhi Sultanate)便高度仰賴突厥裔騎兵古拉姆作為核心精銳部隊，蒙古征服中亞後，德里蘇丹國更轉而擄掠印度教男童加以訓練，充作新一代的伊斯蘭奴隸兵。古拉姆是遊戲中繼「馬穆魯克」(Mameluke)與「新軍」(Janissary)之後第三個代表伊斯蘭精銳奴隸兵的獨有單位，其快速突襲的定位與持長矛、圓盾的裝備大致貼近史實中古拉姆作為前鋒部隊、以快速攻勢消耗敵軍後再由主力接戰的戰術角色；不過真實的古拉姆通常騎馬作戰而非步戰，而且儘管印度斯坦文明主要代表蒙兀兒帝國(Mughal Empire)，古拉姆這類部隊在蒙兀兒時代其實已較少被使用。" },
      { name: "帝王駱駝騎兵", nameEn: "Imperial Camel Rider", effect: "騎兵", note: "「帝王駱駝騎兵」(Imperial Camel Rider)是「重駱駝騎兵」(Heavy Camel Rider)的獨有升級型態，也是印度斯坦文明的第二個獨有單位。根據遊戲說明，「重駱駝」代表中東沙漠地區裝備部分護甲、身經百戰的資深駱駝騎士，這類部隊長年活躍於對抗拜占庭弓箭手，以及自亞洲草原南下的游牧騎射手的戰事中，善用駱駝在乾燥地形的機動優勢週旋於敵軍騎兵之間。遊戲中帝王駱駝騎兵延續了駱駝騎兵剋制騎兵的傳統定位，血量高、速度快且造價低於騎士，是印度斯坦文明對抗敵方騎兵時的重要戰力；由於已是駱駝騎兵科技線的最終型態，帝王駱駝騎兵並無精英版可再升級。" },
    ],
    uniqueTechDetails: [
      {
        name: "大幹道",
        nameEn: "Grand Trunk Road",
        effect: "所有黃金收入 +10%；市集交易費用降低 10%",
        note: "「大幹道」(Grand Trunk Road)是亞洲歷史最悠久、最長的主要道路之一，已存在至少 2,500 年，連結中亞與印度次大陸，全長約 2,400 公里，自孟加拉—緬甸邊境的德納夫（Teknaf）延伸至阿富汗首都喀布爾（Kabul）。此科技在《失落的帝國》(The Forgotten) 中原名「蘇丹」(Sultans)——阿拉伯語中指同時掌握世俗與伊斯蘭宗教權威的統治者，首位以此為號的重要人物是伽色尼王朝（Ghaznavid dynasty）建立者馬哈茂德（Mahmud，998–1030 年在位）。",
      },
      {
        name: "印度火銃",
        nameEn: "Shatagni",
        effect: "火槍兵射程 +2",
        note: "「印度火銃」(Shatagni)一名源自梵語「shat」（शत，意為「百」）與「agni」（अग्नी，意為「火」），是近代早期印度人對火砲、火槍等火器的稱呼，因他們相信這類武器有能力擊殺上百名敵軍而得名。",
      },
    ],
    civBonuses: [
      "黑暗/封建/城堡/帝王時代村民費用 -8/13/18/23%",
      "駱駝騎兵攻擊速度 +20%",
      "火藥部隊 +1 近戰護甲/+1 遠程護甲",
      "可在帝王時代建造商隊旅館",
    ],
    teamBonus: "偵察騎兵系和駱駝單位對建築的攻擊 +2",
  },
  {
    icon: "⛵",
    nameZh: "義大利人",
    nameEn: "Italians",
    civType: "弓箭手與海軍文明",
    region: "南歐",
    architecture: "地中海建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "熱那亞弩手（Genoese Crossbowman）",
    uniqueTechs: "絲路（Silk Road）、煙火術（Pirotechnia）",
    desc: "商人與運輸船造價便宜，科技研發速度也較快，獨有單位熱那亞弩手是對抗騎兵有加成的精銳弩手。",
    historicalBasis: [
      { nameZh: "威尼斯共和國與熱那亞共和國", nameEn: "Republics of Venice & Genoa", period: "中世紀盛期至晚期", note: "文明泛指中世紀義大利半島上林立的城邦、公國、共和國與同盟，其中又以威尼斯與熱那亞兩大海上強權最具代表性——兩者以強大海軍建立起可與其他歐陸列強及鄂圖曼帝國分庭抗禮的海上貿易帝國，地中海制海權攸關雙方商業與文化命脈。遊戲中義大利人主打弓箭手與海軍，獨有單位「熱那亞弩手（Genoese Crossbowman）」直接呼應熱那亞傭兵弩手在中世紀歐洲戰場上的盛名。" },
    ],
    iconTrivia:
      "義大利的文明圖徽取材自「聖喬治十字」，米蘭、熱那亞等多座義大利城市都曾使用這面十字，不過在這些城市的傳統中，它其實是用來紀念聖安波羅修，而非聖喬治。",
    watermarkTrivia:
      "義大利的文明紋章取自「比斯奇歐內」（Biscione，吞人巨蛇紋章），是米蘭維斯孔蒂家族流傳已久的城市象徵；決定版之前，這個位置原本使用的是熱那亞共和國的紋章。",
    castleReference:
      "義大利的專屬城堡外觀近似奧斯塔谷的費尼斯城堡（Fénis Castle）——這座由沙隆家族於14世紀擴建的城堡以雙重同心城牆與密集的塔樓群著稱。決定版之前，HD版的「地中海」共用城堡則是以帕爾馬省的托雷基亞拉城堡（Torrechiara Castle）為藍本。",
    castlePrototypeNames: ["費尼斯城堡 Fénis Castle"],
    castleRealBuildings: [
      { nameZh: "費尼斯城堡", nameEn: "Fénis Castle", wikiTitle: "Fénis Castle", wikiLang: "en" },
    ],
    uniqueUnitDetails: [
      { name: "熱那亞弩手", nameEn: "Genoese Crossbowman", effect: "步弓兵", note: "「熱那亞弩手」(Genoese Crossbowman)重現了中世紀熱那亞(Genoa)著名的傭兵部隊，這批弩手曾受雇保衛熱那亞及其他義大利與歐洲城市，隨身攜帶匕首、弩弓、鎖子甲與稱為「大盾牌」(Pavise)的巨型立盾，射擊後便躲到盾牌後方重新上弦，藉此避開敵方遠程攻擊；他們最特別之處在於以三人為一組作戰——一人負責架設並固定大盾，一人射擊，另一人則負責為第二把弩弓上弦並隨時遞補，等於將射速提升近一倍。熱那亞弩手也曾參與十字軍東征。遊戲中賦予其對騎兵的額外傷害加成，很可能呼應了1096年羅馬教宗曾一度下令禁用弩弓的史實——因為只需簡單訓練的平民弩手，就能輕易擊殺耗費數年培養的重裝騎士，讓弩弓被視為威脅統治階級地位的危險武器。" },
      { name: "傭兵", nameEn: "Condottiero", effect: "步兵", note: "「傭兵」(Condottiero)一詞源自文藝復興時期義大利語，原意為「承包者」，相當於現代英文中的「傭兵隊長」(Mercenary Captain)。史實中的義大利康多提耶利(Condottieri)是中世紀晚期至文藝復興時代，受義大利各城邦與教廷雇用、統率職業傭兵團的軍事領袖；儘管遊戲中的傭兵是以步兵形式呈現，但歷史上的康多提耶利本人多半騎馬作戰，其麾下部隊也以身著重甲的騎乘武裝扈從(Men-at-arms)為主力。傭兵在遊戲中作為義大利文明的獨有單位，體現了當時義大利城邦普遍仰賴雇傭軍事力量、而非常備軍隊維持戰事的時代特色。" },
    ],
    uniqueTechDetails: [
      {
        name: "絲綢之路",
        nameEn: "Silk Road",
        effect: "貿易單位費用 -50%",
        note: "絲路（Silk Road）是起自中國、貫穿歐亞大陸的古代貿易路線網絡，形成於漢朝，往來的不只是絲綢等亞洲奢侈品與歐洲物產，宗教、思想乃至疾病也隨之傳播，其興盛與變遷橫跨約西元前200年至西元1450年間。中世紀晚期的義大利各城邦（如威尼斯、熱那亞）正是東西方貿易的重要轉運樞紐，這項科技即以絲路貿易為名。",
      },
      {
        name: "火器學",
        nameEn: "Pirotechnia",
        effect: "火槍兵造成的穿越傷害 +15%，並提升命中率",
        note: "「Pirotecnìa」是義大利文詞彙，原泛指以火冶煉、加工金屬的技術，其後（與更常見的「pirotecnica」一詞並用）逐漸轉指製作煙火的技藝。這項科技的命名很可能致敬西恩納（Siena）化學家、礦物學家暨冶金學家萬諾喬・比林古喬（Vannoccio Biringuccio，1480年－約1539年）身後於1540年出版的十卷本著作《De la pirotechnia》（論火器術）。",
      },
    ],
    civBonuses: [
      "進入下一個時代費用 -15%",
      "步弓兵和傭兵 +1 近戰護甲/+1 遠程護甲",
      "碼頭和大學科技費用 -25%",
      "火藥單位費用 -20%",
      "漁船費用 -15%",
    ],
    teamBonus: "帝王時代軍營可生產傭兵",
  },
  {
    icon: "🐎",
    nameZh: "馬扎爾人",
    nameEn: "Magyars",
    civType: "騎兵文明",
    region: "中歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "馬扎爾驃騎兵（Magyar Huszar）",
    uniqueTechs: "科維努斯軍隊（Corvinian Army）、反曲弓（Recurve Bow）",
    desc: "獵殺野生動物取得的食物較多，獨有單位馬扎爾驃騎兵是造價低廉、機動性極高的輕騎兵，適合大範圍騷擾。",
    historicalBasis: [
      { nameZh: "匈牙利王國", nameEn: "Kingdom of Hungary", period: "1000 年建國", note: "文明對應中世紀匈牙利民族及其建立的匈牙利王國。伊什特萬一世（Prince/King Istvan I，即聖史蒂芬） 完成其父的建國藍圖——鞏固王權、改革國家體制並引入基督教，於西元 1000 年獲教宗加冕，正式建立匈牙利王國，此後馬扎爾人源自歐亞草原遊牧民族的文化色彩逐漸淡去，改由基督教與西歐文明元素主導。文明圖徽取材自匈牙利王室的「阿爾帕德條紋（Árpád stripes）」，介面圖像則是匈牙利歷代君主加冕用的「聖史蒂芬王冠（Holy Crown of St. Stephen）」。" },
    ],
    iconTrivia:
      "決定版中馬扎爾人的文明圖徽取材自「阿爾帕德條紋」（Árpád stripes），紅白相間的條紋源自匈牙利建國者阿爾帕德王朝的紋章，遊戲中馬扎爾驃騎兵的盾牌上也繪有同樣圖案，至今仍是匈牙利民族認同的重要象徵。",
    watermarkTrivia:
      "馬扎爾的文明紋章取自匈牙利歷代君主的傳家寶冠「聖史蒂芬王冠」，是匈牙利王權正統性的象徵，歷代國王加冕時皆須配戴此冠。",
    castleReference:
      "馬扎爾的專屬城堡與匈牙利的沃伊達奇城堡（Vajdahunyad Castle）及沙爾瓦爾城堡（Sárvár）皆有相似之處，兩者都是匈牙利具代表性的城堡建築。",
    castlePrototypeNames: [
      "沃伊達奇城堡 Vajdahunyad Castle",
      "沙爾瓦爾城堡 Sárvár",
    ],
    castleRealBuildings: [
      {
        nameZh: "沃伊達奇城堡",
        nameEn: "Vajdahunyad Castle",
        wikiTitle: "Vajdahunyad Castle",
        wikiLang: "en",
      },
      {
        nameZh: "沙爾瓦爾城堡",
        nameEn: "Sárvári vár",
        wikiTitle: "Sárvári vár",
        wikiLang: "hu",
      },
    ],
    uniqueUnitDetails: [{ name: "馬扎爾驃騎", nameEn: "Magyar Huszar", effect: "騎兵", note: "「馬扎爾驃騎」(Magyar Huszar)的稱呼源自「驃騎兵」(Hussar)一詞，根據維基記載，此一兵種專指15世紀由匈牙利人組建的輕騎兵部隊，士兵自小便在匈牙利平原上習於騎術，擅長偵查與突襲，但因裝備輕便而不適合正面迎戰重騎兵或步兵方陣。「驃騎兵」一詞原本專屬於馬扎爾人、波蘭人、塞爾維亞人等中東歐民族，其後才被歐洲各國軍隊廣泛採用並延續至拿破崙時代。這也呼應了馬扎爾人自9、10世紀起慣以輕騎兵搭配反曲弓四處劫掠的傳統，直到955年萊希費爾德之戰落敗後，才逐漸轉向以步騎混合為主的西歐式戰術。" }],
    uniqueTechDetails: [
      {
        name: "科維尼安軍隊",
        nameEn: "Corvinian Army",
        effect: "馬扎爾驃騎黃金費用由額外食物成本取代",
        note: "科維尼安軍隊（Corvinian Army）指15世紀中後期匈牙利國王馬加什一世·科維努斯（Matthias Corvinus）麾下的軍隊，俗稱「黑軍」（Black Army，可能因其盔甲顏色得名），是中世紀歐洲最早大量配備早期火器的職業常備軍之一。1485年時規模約28,000人，為當時歐洲最大的常備軍，成員來自捷克、日耳曼、塞爾維亞、波蘭及匈牙利等多個民族，曾與神聖羅馬帝國、鄂圖曼帝國及胡斯派交戰；決定版之前此科技原稱「Mercenaries」，取材自9至10世紀匈牙利騎兵常受拜占庭等統治者雇傭作戰的歷史。",
      },
      {
        name: "反曲弓",
        nameEn: "Recurve Bow",
        effect: "騎馬弓兵攻擊力 +1、射程 +1",
        note: "反曲弓（recurve bow）指弓臂末端向外反彎的複合弓，歷史上廣泛見於歐亞草原游牧民族，包括馬扎爾人、斯基泰人、薩爾馬提亞人、匈人、保加爾人、突厥人、蒙古人等，多以木料、獸角與筋腱層疊膠合製成。匈牙利騎兵所用的反曲弓常以骨料強化，配合迂迴騎射、佯裝撤退誘敵的游牧戰術，是匈牙利王國時期的重要傳統武器。",
      },
    ],
    civBonuses: ["村民一擊即可擊敗狼", "偵察騎兵系單位費用 -15%", "近戰攻擊升級免費"],
    teamBonus: "騎馬弓兵訓練速度 +25%",
  },
  {
    icon: "🐫",
    nameZh: "柏柏人",
    nameEn: "Berbers",
    civType: "騎兵與海軍文明",
    region: "北非",
    architecture: "非洲建築",
    expansion: "世紀帝國II：非洲王國",
    uniqueUnit: "駱駝弓騎兵（Camel Archer）",
    uniqueTechs: "城堡區（Kasbah）、馬格里布駱駝（Maghrebi Camels）",
    desc: "騎乘單位移動速度加快，市場交易手續費也較低，獨有單位駱駝弓騎兵結合了騎乘機動性與遠程攻擊力。",
    historicalBasis: [
      {
        nameZh: "阿爾摩拉維德王朝",
        nameEn: "Almoravid dynasty",
        period: "1040–1147 年",
        note: "稱霸馬格里布並揮軍伊比利，征服當地諸「泰法」小國，一度阻擋了西班牙基督教諸國的南下攻勢。",
      },
      {
        nameZh: "阿爾摩哈德哈里發國",
        nameEn: "Almohad Caliphate",
        period: "1121–1269 年",
        note: "繼承阿爾摩拉維德王朝的統治並進一步擴張政治影響力，兩者治下西方中世紀穆斯林世界達到政治與文化的巔峰。",
      },
    ],
    iconTrivia:
      "柏柏人的文明圖徽是一面稱為「阿達爾加」的蘋果形皮革盾牌，主要產自摩洛哥非斯，原為穆斯林統治下西班牙的輕騎兵所用，後傳入基督徒軍隊。盾面繪製的「亞茲」符號，代表柏柏人自稱的「自由之人」（Amazigh）。",
    watermarkTrivia:
      "柏柏人的文明紋章取自納斯里王朝的紋章，這是伊比利半島最後一個穆斯林政權，統治格拉納達酋長國，直到1492年被卡斯提亞攻陷為止。",
    castleReference:
      "柏柏人的專屬城堡外觀近似摩洛哥馬拉喀什的卡斯巴城防（Kasbah of Marrakesh）——這片夯土城塞區由穆瓦希德王朝於12世紀闢建，長期做為馬拉喀什舊城的統治核心。",
    castlePrototypeNames: ["馬拉喀什卡斯巴 Kasbah of Marrakesh"],
    uniqueUnitDetails: [
      { name: "駱駝弓兵", nameEn: "Camel Archer", effect: "騎馬弓兵", note: "「駱駝弓兵」(Camel Archer)呈現的是柏柏人在北非沙漠地帶劫掠作戰的傳統：駱駝適應沙地移動快速的特性，使柏柏人得以騎乘駱駝、同時開弓射箭，大幅提升突襲效率。根據維基記載，遊戲中此單位訓練完成時發出的音效沿用一般駱駝騎兵的叫聲，而非制式軍樂，也是對其「乘駱駝作戰」本質的呼應。" },
      { name: "標槍騎兵", nameEn: "Genitour", effect: "騎馬矛兵", note: "「標槍騎兵」(Genitour)之名源自西班牙文「吉內特」(Jinete，意為騎士)，而Jinete一詞又源自北非柏柏部族「澤納塔」(Zenata)，正是最早發展出這種快速機動、投擲標槍騷擾戰術的族群。歷史上澤納塔騎兵常受雇於不同統治者，例如1301年格拉納達的穆罕默德二世便曾派遣一支澤納塔部隊支援阿拉貢的海梅二世以換取戰船，規模時達萬人之譜；這種「受雇聽命於盟友」的傭兵傳統，也正是維基推測Genitour在遊戲中被設計為柏柏人團隊加成、可分享給盟友使用的靈感來源。" },
    ],
    uniqueTechDetails: [
      {
        name: "聚居堡壘",
        nameEn: "Kasbah",
        effect: "團隊城堡工作速度 +25%",
        note: "卡斯巴（Kasbah，阿拉伯文 قصبة）是北非馬格里布（Maghreb）地區常見的堡壘式建築，柏柏人正發源於此地；在不同語言中，這個詞或其在地借詞也可泛指聚落、要塞、瞭望塔或碉堡。中世紀馬格里布政治分裂、部族林立，當地城市、商站與糧倉因此多築有堡壘防禦；摩爾人征服伊比利半島後，也把這種建築傳統帶入西班牙，當地借用此詞衍生出「alcazaba」（意為要塞）。",
      },
      {
        name: "馬格里布駱駝",
        nameEn: "Maghrebi Camels",
        effect: "駱駝單位每分鐘恢復 15 點生命值",
        note: "「馬格里布」（Maghreb／Maghrib）是阿拉伯文對非洲西北部（今摩洛哥、阿爾及利亞、突尼西亞，有時也含利比亞）的稱呼，字面上也有「西方」之意；因此「馬格里布駱駝」（Maghrebi Camels）字面即為「來自馬格里布地區的駱駝」，呼應柏柏人正發源自這片以駱駝商隊貿易聞名的北非地區。",
      },
    ],
    civBonuses: [
      "黑暗時代村民移動速度 +5%，封建時代開始速度 +10%",
      "城堡/帝王時代馬廄單位費用 -15/20%",
      "船艦移動速度 +10%",
    ],
    teamBonus: "城堡時代開始可在射箭場生產標槍騎兵",
  },
  {
    icon: "🏹",
    nameZh: "衣索比亞人",
    nameEn: "Ethiopians",
    civType: "弓兵文明",
    region: "東非",
    architecture: "非洲建築",
    expansion: "世紀帝國II：非洲王國",
    uniqueUnit: "修塔戰士（Shotel Warrior）",
    uniqueTechs: "扭力引擎（Torsion Engines）、皇室繼承人（Royal Heirs）",
    desc: "科技研發速度加快，弓箭手攻擊速度也有提升，獨有單位修塔戰士是攻擊速度極快的步兵。",
    historicalBasis: [
      { nameZh: "阿克蘇姆王國與扎格維王朝", nameEn: "Aksumite & Zagwe kingdoms", period: "阿克蘇姆約 1–10 世紀；扎格維約 900–1270 年", note: "隨《The African Kingdoms》加入，以非洲之角的阿克蘇姆王國與其後的扎格維王朝為原型。遊戲中衣索比亞人主打步射手，弓箭手線可獲得完整升級並攻速最快，呼應該地區傳統上擅長弓箭作戰的軍事文化；獨有單位「肖特爾戰士（Shotel Warrior）」是攻擊力高但護甲薄弱的快速步兵。每晉升一個時代即獲得食物與黃金補助，呼應阿克蘇姆作為古代紅海貿易樞紐的經濟角色。" },
    ],
    uniqueUnitDetails: [{ name: "彎刀戰士", nameEn: "Shotel Warrior", effect: "步兵", note: "「彎刀戰士」(Shotel Warrior)使用的武器「肖特爾」(Shotel)是一種源自衣索比亞的鐮刀狀彎刀，其獨特的弧形刀身設計可讓使用者繞過對手的盾牌直取要害；面對騎兵時，肖特爾更能鉤住騎士將其拉下馬。根據維基記載，歷史上使用這種武器的戰士被稱為「肖特萊」(Shotelai)。" }],
    uniqueTechDetails: [
      {
        name: "皇族血脈",
        nameEn: "Royal Heirs",
        effect: "彎刀戰士和駱駝騎乘單位受到騎乘單位的傷害 -3",
        note: "「皇族血脈」（Royal Heirs）指的是所羅門王朝（Solomonic dynasty），衣索比亞帝國自稱其王室世系可追溯至《聖經》中的所羅門王與示巴女王（Queen of Sheba），傳說示巴女王在耶路撒冷覲見所羅門後誕下王子孟利克一世（Menelik I）。1270年，耶庫諾·阿姆拉克（Yekuno Amlak）推翻扎格維王朝（Zagwe dynasty）並自稱所羅門後裔，建立所羅門王朝，該王朝一直延續到1974年才告終。",
      },
      {
        name: "扭力彈射器",
        nameEn: "Torsion Engines",
        effect: "攻城器製造所單位的爆炸半徑提升",
        note: "「扭力彈射器」（Torsion Engines）泛指利用絞緊繩束或獸筋產生扭力來發射投射物的古代攻城武器類型，最早由古希臘（如馬其頓腓力二世與亞歷山大大帝麾下工程師）發展，一直沿用至14世紀火砲攻城武器興起後才逐漸被淘汰。這項科技也呼應衣索比亞所在的庫施王國（Kingdom of Kush，建於西元前1070年）：努比亞地區的庫施在西元前8世紀已發展出攻城塔、破城槌等成熟的攻城技術，其軍事組織也深深影響後繼的努比亞基督教王國。",
      },
    ],
    civBonuses: [
      "升級至下一個時代時獲得 +100 黃金和 +100 食物",
      "步弓兵攻擊速度 +18%",
      "重裝長槍兵升級免費",
    ],
    teamBonus: "哨站視野 +3 且不需要石料",
    iconTrivia:
      "衣索比亞的文明圖徽是一面衣索比亞盾牌，上面裝飾著代表衣索比亞十字（又稱科普特十字）的圖案。",
    watermarkTrivia:
      "衣索比亞的文明紋章取自大英博物館館藏的一枚阿克蘇姆王國錢幣，鑄造者為4世紀國王埃扎那，他也是率先將基督教定為阿克蘇姆國教的君主。",
    castleReference:
      "衣索比亞的城堡是以衣索比亞貢德爾的法西爾蓋比城堡群（Fasil Ghebbi）為原型，由17世紀的法西利德斯皇帝下令興建，是貢德爾王朝的皇城核心；由於實際建造年代晚於遊戲設定時代，同樣屬於時代錯置的設計。",
    castlePrototypeNames: ["法西爾蓋比城堡群 Fasil Ghebbi"],
    castleRealBuildings: [
      { nameZh: "法西爾蓋比城堡群", nameEn: "Fasil Ghebbi", wikiTitle: "Fasil Ghebbi", wikiLang: "en" },
    ],
  },
  {
    icon: "🗡️",
    nameZh: "馬利人",
    nameEn: "Malians",
    civType: "步兵文明",
    region: "西非",
    architecture: "非洲建築",
    expansion: "世紀帝國II：非洲王國",
    uniqueUnit: "格貝托女戰士（Gbeto）",
    uniqueTechs: "提圭（Tigui）、法林巴（Farimba）",
    desc: "建築造價便宜、生產速度也較快，獨有單位格貝托女戰士是遠程投擲的步兵，能有效剋制其他步兵單位。",
    historicalBasis: [
      { nameZh: "馬利帝國", nameEn: "Mali Empire", period: "約 1235–1600 年", note: "隨《The African Kingdoms》加入，對應西非的馬利帝國。文明戰役《Sundjata（順迪亞塔）》即以馬利帝國開國君主順迪亞塔·凱塔（Sundjata Keita，約 1217–1255）為主角，描寫他統一撒哈拉以南各分裂王國、對抗蘇蘇王國好戰君主蘇曼古魯·康特（Sumanguru Kanté）、並在基里納戰役取得決定性勝利，進而成為馬利帝國首位「曼薩（Mansa，即皇帝）」的〈順迪亞塔史詩〉故事。文明另一位重要歷史人物是 曼薩·穆薩（Mansa Musa，約 1280–約 1337）——馬利帝國第十任曼薩，在他治下帝國進入黃金盛世，以其驚人財富聞名於世。" },
    ],
    iconTrivia:
      "馬利的文明圖徽同時也是《非洲王國》資料片（馬利正是在此資料片加入遊戲）的整體代表圖示，造型類似迦納、貝南等西非地區傳統的鳥面面具。",
    watermarkTrivia:
      "馬利的文明紋章取自《加泰隆尼亞地圖集》中描繪馬利國王曼薩・穆薩手持金塊的畫像；決定版之前，這個位置原本使用的是廷巴克圖手抄本中的一頁占星圖。",
    castleReference:
      "馬利的專屬城堡近似北非的穆拉比特泥造建築，例如馬拉喀什的庫巴（Koubba）與摩洛哥的艾本哈杜（Aït Benhaddou）土堡群；同時帶有蘇丹－薩赫勒式清真寺的特徵，例如廷巴克圖的津加里貝爾清真寺（Djinguereber Mosque）。這些都是風格範例而非特定原型。",
    uniqueUnitDetails: [{ name: "飛刀女獵手", nameEn: "Gbeto", effect: "步兵", note: "「飛刀女獵手」(Gbeto)之名來自西非貝南地區「豐族」(Fon)語言，意為「女獵人」；根據維基引述的法國歷史學家 Hélène d'Almeida-Topor 研究，達荷美王國著名的全女性軍團「達荷美女戰士」(Dahomey Amazons)正是由象群女獵人組成的部隊。不過Gbeto所持的投擲武器「昆賓加」(Kpinga)，歷史上其實是尚德族(Azande)的武器，並非豐族所用；由於達荷美王國與豐族在歷史上並不屬於馬利帝國範疇，維基推測遊戲可能是將馬利文明擴大詮釋為涵蓋西非多個民族的代表，才選用了這個單位作為其獨有兵種。" }],
    uniqueTechDetails: [
      {
        name: "部落領袖",
        nameEn: "Farimba",
        effect: "城鎮中心沒有駐軍也會發射箭矢",
        note: "「部落領袖（Farimba）」源自馬利帝國（Mali Empire）軍事貴族階層「法拉里」（Farari）的成員頭銜，法林巴在戰時擔任騎兵指揮官，負責監督地方統治者、確保地方政策不違背皇帝旨意，並在各行省首府自行率領小規模駐軍，若判斷附庸領主行事失當甚至可能接管當地朝政。",
      },
      {
        name: "驃悍精神",
        nameEn: "Tigui",
        effect: "騎兵攻擊 +5",
        note: "「驃悍精神（Tigui）」原意是馬利家戶中的「一家之主」，負責確保家務運作順暢。此科技以此為喻，讓城鎮中心即使沒有駐軍也能自行發射箭矢防禦，象徵城鎮中心如同「Tigui」一般，具備不需仰賴他人（駐軍）介入即可自主運作、防禦的能力。",
      },
    ],
    civBonuses: [
      "建築木材費用 -15%",
      "村民存放黃金 +10%",
      "軍營單位在封建/城堡/帝王時代的遠程護甲 +1/+2/+3",
    ],
    teamBonus: "大學工作速度 +80%",
  },
  {
    icon: "⛵",
    nameZh: "葡萄牙人",
    nameEn: "Portuguese",
    civType: "海軍與火藥文明",
    region: "西南歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：非洲王國",
    uniqueUnit: "風琴炮（Organ Gun）／卡拉維爾帆船（Caravel）",
    uniqueTechs: "環球航行（Circumnavigation）、火繩槍（Arquebus）",
    desc: "各項科技與船隻造價都較便宜，獨有單位風琴炮是多管齊發的火藥單位，卡拉維爾帆船則是造價低廉的戰船。",
    historicalBasis: [
      { nameZh: "葡萄牙王國", nameEn: "Kingdom of Portugal", period: "中世紀盛期至大航海時代前夕", note: "文明對應與西班牙比鄰而立、位於伊比利半島西部的葡萄牙王國。葡萄牙中世紀史大致分三階段：西羅馬帝國瓦解後西哥德王國的擴張、伊斯蘭統治下的伊比利，以及基督教諸國的收復失地運動——由西哥德貴族佩拉約（Pelagius）於約西元 722 年起兵反抗穆斯林統治，建立阿斯圖里亞斯王國，是收復失地的第一步。國王阿方索四世（Afonso IV，1291–1357）與航海家亨利王子（Infante Henrique，1394–1460）都大力投資海軍與遠航探索，亨利王子更被視為「大航海時代」的主要推手，監督卡拉維爾帆船的發展並資助多次非洲航行。葡萄牙人是遊戲中第一個擁有獨有建築（Feitoria／商站）的文明。" },
    ],
    iconTrivia:
      "決定版介面畫面用的是葡萄牙獨有戰船卡拉維爾帆船；在此之前，導覽列左右下角原本是西葡地區傳統的藍白瓷磚畫「阿祖雷賀」，中央則是葡萄牙王室傳統紋章——這面HD版的紋章如今就是決定版葡萄牙的文明圖徽。",
    watermarkTrivia:
      "葡萄牙的文明紋章就是獨有戰船卡拉維爾帆船，船帆上繪有基督騎士團的十字紋章；決定版之前，導覽列左右下角原本是傳統藍白瓷磚畫「阿祖雷賀」。",
    castleReference:
      "葡萄牙的專屬城堡外觀近似兩座城堡的混合體：聖瑪利亞達費拉城堡（Castle of Santa Maria da Feira）以多座尖頂角塔構成的獨特輪廓聞名，布拉干薩城堡（Castle of Bragança）則是葡萄牙東北部保存完整的中世紀城牆聚落。",
    castlePrototypeNames: [
      "聖瑪利亞達費拉城堡 Castle of Santa Maria da Feira",
      "布拉干薩城堡 Castle of Bragança",
    ],
    castleRealBuildings: [
      { nameZh: "聖瑪利亞達費拉城堡", nameEn: "Castle of Santa Maria da Feira", wikiTitle: "Castle of Santa Maria da Feira", wikiLang: "en" },
      { nameZh: "布拉干薩城堡", nameEn: "Castle of Bragança", wikiTitle: "Castle of Bragança", wikiLang: "en" },
    ],
    uniqueUnitDetails: [
      { name: "風琴砲", nameEn: "Organ Gun", effect: "攻城火藥單位", note: "「風琴砲」(Organ Gun)在歷史上稱為「排砲」(ribauldequin)，是文藝復興時期一種將多支小口徑鐵管並排固定於木製砲架上的齊射武器，開火時如齊射般噴出大量鐵彈，主要用於對付密集步兵；其外型因酷似管風琴而得名。根據維基記載，已知最早的排砲於1339年由英王愛德華三世的軍隊在英法百年戰爭中使用，其後米蘭等勢力也曾在15世紀末的義大利戰爭中使用九管排砲。" },
      { name: "卡拉維爾帆船", nameEn: "Caravel", effect: "戰艦", note: "「卡拉維爾帆船」(Caravel)是葡萄牙人在大航海時代廣泛使用的輕型帆船，據信是葡萄牙人為探索非洲海岸而研發，其最大優點在於航速快、且擅長逆風航行。1492年哥倫布航向新大陸所用的三艘船中，「尼娜號」與「平塔號」皆為卡拉維爾帆船，可見其在大航海時代的代表性地位。" },
    ],
    uniqueTechDetails: [
      {
        name: "環球航行",
        nameEn: "Circumnavigation",
        effect: "探索全地圖；船隻訓練速度 +33%",
        note: "這項科技呼應人類史上首次環球航行——由葡萄牙探險家麥哲倫（Ferdinand Magellan）率領的麥哲倫遠征（1519–1522），儘管該船隊實際上是效力於西班牙王室；葡萄牙本身則以率先開展大航海時代、開闢經非洲繞行至印度的新航路而聞名。",
      },
      {
        name: "火繩槍",
        nameEn: "Arquebus",
        effect: "火藥單位對移動目標射擊更準確",
        note: "火繩槍（arquebus）是文藝復興時期在歐洲與地中海地區出現的早期長管手持火器，最初指槍身下方帶鉤狀凸起、可倚靠城垛等物穩定射擊的「掛鉤槍」；15世紀晚期加裝槍托、火藥皿與火繩槍機後，成為最早配備扳機的手持火器。葡萄牙人早在1472年薩莫拉（Zamora）之戰便已使用火繩槍。",
      },
    ],
    civBonuses: [
      "漿果採集者除了食物外，也能產生木材",
      "所有單位 -20% 黃金成本",
      "可於帝王時代建造港灣大商站",
      "船隻在封建/城堡/帝王時代生命值 +10/15/20%",
    ],
    teamBonus: "科技研發速度 +25%",
  },
  {
    icon: "🐘",
    nameZh: "緬甸人",
    nameEn: "Burmese",
    civType: "步兵與騎兵文明",
    region: "東南亞",
    architecture: "東南亞建築",
    expansion: "世紀帝國II：崛起的拉惹",
    uniqueUnit: "象戰弓兵（Arambai）",
    uniqueTechs: "曼尼普爾騎兵（Manipur Cavalry）、象轎（Howdah）",
    desc: "攻城武器與步兵升級費用較低，獨有單位象戰弓兵是投擲武器的騎象單位，攻擊力會隨等級持續提升。",
    historicalBasis: [
      {
        nameZh: "蒲甘王朝",
        nameEn: "Pagan Kingdom",
        period: "849–1297 年",
        note: "由阿奴律陀建立，是史上第一個統一緬甸地區的王朝，可謂緬甸的「第一帝國」。",
      },
      {
        nameZh: "東吁王朝（東吁帝國）",
        nameEn: "Toungoo Empire / Dynasty",
        period: "1510–1752 年",
        note: "在莽應龍治下疆域達東南亞史上最大，是接續蒲甘王朝而起、規模更大的「第二帝國」；文明設計上是把兩個不同時期的巔峰疊加成單一文明代表。",
      },
    ],
    iconTrivia:
      "決定版之前，遊戲導覽列中央顯示的是一隻綠孔雀，這是緬甸歷代王朝自11世紀以來的王室象徵，18世紀貢榜王朝的紋章上也採用了牠；決定版中緬甸的文明圖徽正是取自這隻綠孔雀。",
    watermarkTrivia:
      "緬甸的文明紋章取自緬甸蒲甘的佛塔群景象，11至13世紀全盛時期蒲甘曾建有逾萬座佛塔、寺廟與僧院，如今仍留存約2,200座，與圖徽所用的綠孔雀是不同圖像。",
    castleReference:
      "緬甸的專屬城堡並非以單一古蹟為原型，而是拼組多處緬甸歷史建築而成：頂部的鐘形佛塔取自敏貢的欣比梅白塔（Hsinbyume Pagoda），左側高塔取自因瓦古城的南明瞭望塔（Nanmyin Tower），基座磚牆取自同在敏貢的敏貢佛塔（Mingun Pahtodawgyi）巨大磚體。城牆雉堞另參考了因瓦古城外牆、曼德勒王宮城牆與溫加巴寺。",
    castlePrototypeNames: [
      "欣比梅白塔 Hsinbyume Pagoda",
      "南明瞭望塔 Nanmyin Tower",
      "敏貢佛塔 Mingun Pahtodawgyi",
      "因瓦古城外牆 Outer Walls of Inwa",
      "曼德勒王宮城牆 Mandalay Palace Wall",
      "溫加巴寺 Wingaba Monastery",
    ],
    uniqueUnitDetails: [{ name: "飛鏢騎兵", nameEn: "Arambai", effect: "遠程騎兵單位", note: "「飛鏢騎兵」(Arambai)之名源自一種尖端銳利、尾端裝有羽飾的標槍狀武器「阿蘭拜」，是印度東北部曼尼普爾地區「梅泰人」(Meitei)的祕密武器：戰時會在標槍塗上毒藥，插在馬鞍旁的箭筒中，騎兵疾馳接近敵陣後擲出標槍便迅速撤離，令敵方難以反應，這項傳統技藝至今仍在當地「跨賈特拉」(Kwak Jatra)節慶中傳承。不過歷史上曼尼普爾王國其實長期是緬甸東吁王朝的敵人，直到緬甸國王莽應龍(Bayinnaung)去世後很久的17、18世紀，曼尼普爾騎兵才真正效力於緬甸軍隊，且主要以長矛作戰而非標槍；緬甸本身騎兵傳統上則慣用類似作用的短投槍，遊戲中的Arambai可視為對這類戰術的綜合呈現。" }],
    uniqueTechDetails: [
      {
        name: "曼尼普爾騎兵",
        nameEn: "Manipur Cavalry",
        effect: "騎兵對抗遠程士兵時攻擊 +4",
        note: "曼尼普爾王國（又稱岡勒帕克王國）長期與緬甸東吁帝國交戰、多次抵禦緬甸入侵；直到莽應龍身後的17–18世紀，曼尼普爾騎兵才轉而效力於緬甸軍隊，而且主要擔任長槍騎兵——跟這項科技「剋制遠程兵種」的效果不同，緬甸騎兵傳統上其實是用短標槍，打法接近象戰弓兵（Arambai）。",
      },
      {
        name: "象轎",
        nameEn: "Howdah",
        effect: "矛象伕 +1 近戰護甲/+1 遠程護甲",
        note: "「Howdah」源自印地語「हौदा」與阿拉伯語「هَوْدَج」，字面意思是「駱駝轎」，指架在大象背上供人乘坐的座椅或平台，南亞、東南亞的士兵與王室成員騎乘戰象時常見使用。",
      },
    ],
    civBonuses: [
      "伐木場科技免費",
      "封建/城堡/帝王時代時步兵攻擊 +1/+2/+3",
      "矛象伕 +1 近戰護甲/+1 遠程護甲",
      "修道院科技花費 -50%",
    ],
    teamBonus: "遊戲開始時可在地圖上看見聖物",
  },
  {
    icon: "🛕",
    nameZh: "高棉人",
    nameEn: "Khmer",
    civType: "攻城武器與大象文明",
    region: "東南亞",
    architecture: "東南亞建築",
    expansion: "世紀帝國II：崛起的拉惹",
    uniqueUnit: "弩砲戰象（Ballista Elephant）",
    uniqueTechs: "象牙劍（Tusk Swords）、雙弩（Double Crossbow）",
    desc: "建築不需鋪路即可興建，農民也能直接建造攻城武器，獨有單位弩砲戰象是能有效對抗大量步兵的攻城型戰象。",
    historicalBasis: [
      { nameZh: "高棉帝國（吳哥王朝）", nameEn: "Khmer Empire — Angkor", period: "9–15 世紀", note: "文明對應以今日柬埔寨吳哥（Angkor）為首都的高棉帝國——吳哥是工業革命前世界上規模最大的城市之一。君主蘇利耶跋摩一世（Suryavarman I）是帝國史上重要的擴張者，遊戲以攻城武器與戰象為特色，獨有單位「投石戰象（Ballista Elephant）」搭配強力蠍砲科技樹，呼應高棉軍隊善用大型戰象與精密攻城器械的歷史形象。高棉人也是唯一房屋可駐紮居民的文明，可將農地被房屋圍住當作臨時碉堡使用。" },
    ],
    iconTrivia:
      "高棉的文明圖徽取材自柬埔寨巴戎寺（Bayon Temple）石像上所描繪的觀世音菩薩（Avalokiteśvara）容顏。",
    watermarkTrivia:
      "高棉的文明紋章描繪的是迦樓羅（Garuda），一種人身鳥首的神話生物，常見於吳哥窟等高棉建築的浮雕之中，象徵力量；這個形象也與現代泰國國徽上的迦樓羅（Phra Khrut Pha）相近。",
    castleReference:
      "根據官方設定「Based on Phimeanakas temple in Angkor Thom」，高棉的專屬城堡是以吳哥城（Angkor Thom）內的空中宮殿神廟（Phimeanakas）為原型，這座階梯式的須彌山式神廟是高棉王宮的核心建築。其所屬的東南亞建築風格則另以吳哥窟式為城堡時代主調，帝王時代轉為飾有巨大人面塔的巴戎寺風格。",
    castlePrototypeNames: ["空中宮殿 Phimeanakas"],
    castleRealBuildings: [
      { nameZh: "空中宮殿", nameEn: "Phimeanakas", wikiTitle: "Phimeanakas", wikiLang: "en" },
    ],
    uniqueUnitDetails: [{ name: "弩砲象", nameEn: "Ballista Elephant", effect: "攻城騎兵", note: "「弩砲象」(Ballista Elephant)反映的是高棉帝國以戰象為核心戰力的軍事傳統：中國文獻作者馬端臨曾記載，蘇利耶跋摩二世(Suryavarman II，1113–1150年在位)麾下戰象部隊多達二十萬頭之譜。現存高棉王朝12世紀末至13世紀初的多處浮雕，也顯示當時軍隊確實曾嘗試將弩砲或弓弩架設在象背上作戰。" }],
    uniqueTechDetails: [
      {
        name: "象牙劍",
        nameEn: "Tusk Swords",
        effect: "矛象伕攻擊 +3",
        note: "「象牙劍」(Tusk Swords)指專門設計、成對裝設在戰象象牙上的利刃，搭配戰象護甲後能大幅提升戰象在戰場上的威嚇力與殺傷力；史料顯示曾存在數以百計甚至上千把象牙劍，但如今僅有少數留存，可在博物館中見到實物。",
      },
      {
        name: "雙弩箭",
        nameEn: "Double Crossbow",
        effect: "弩砲象和弩砲能同時發射額外箭矢",
        note: "「雙弩箭」(Double Crossbow)反映了弩的設計演進：透過裝配多組弩臂增加張力，發展出雙弓甚至三弓弩。12、13 世紀的高棉（Khmer）浮雕顯示，高棉人曾使用雙弩，這項技術原是從中國引進、用於圍城與城池防禦，而高棉人則將其安裝在戰象背上使用。",
      },
    ],
    civBonuses: [
      "不需要建築即可升級到下一時代或解鎖其他建築",
      "農夫不需要磨坊/城鎮中心即可存放食物",
      "村民可以駐守在居住房舍裡",
      "矛象伕移動速度 +10%",
    ],
    teamBonus: "弩砲射程 +1",
  },
  {
    icon: "🏹",
    nameZh: "越南人",
    nameEn: "Vietnamese",
    civType: "弓兵文明",
    region: "東南亞",
    architecture: "東南亞建築",
    expansion: "世紀帝國II：崛起的拉惹",
    uniqueUnit: "藤甲弓兵（Rattan Archer）",
    uniqueTechs: "傘蓋（Chatras）、紙幣（Paper Money）",
    desc: "弓箭手生命值較高，獨有單位藤甲弓兵擁有優異的護甲，是相當耐打的遠程單位。",
    historicalBasis: [
      { nameZh: "大越（黎朝，抗明藍山起義）", nameEn: "Đại Việt — Later Lê dynasty, Lam Sơn uprising", period: "1418–1428 年起義；其後建立後黎朝", note: "文明對應中世紀越南「大越（Đại Việt）」政權，尤其聚焦於黎利（Lê Lợi，1385–1433）領導的「藍山起義（Lam Sơn uprising）」——黎利出身地方豪族，於 1418 年起兵反抗明朝統治，經十年苦戰於 1428 年擊敗明軍、恢復大越獨立，其後建立後黎朝，成為越南第一位皇帝。文明戰役《Le Loi（黎利）》共 6 個關卡即描寫此段歷史，可用英雄單位包括裴壁、丁烈、黎利、黎展、劉仁澍、黎來等人。" },
    ],
    iconTrivia:
      "越南的文明圖徽可能是嘉隆帝在位時期阮朝旗幟的圓形化版本，不過這面旗幟是否真實存在、是否曾被使用，至今仍有爭議；也有一說認為圖徽其實是繪有越南太陽符號的藤製盾牌，獨有單位藤甲弓兵所持的正是一面小型藤盾。",
    watermarkTrivia:
      "越南的文明紋章取材自河內還劍湖的金龜（還劍神龜），呼應黎利向金龜神歸還寶劍的傳說；決定版之前的舊版介面圖案其實是黎朝風格的龍，兩側各站一名持劍女子，可能影射徵氏姊妹。",
    castleReference:
      "越南的城堡是以19世紀阮朝於順化興建的順化皇城為藍本，並融入 Ngan Gate 的元素；由於順化皇城的興建年代明顯晚於遊戲設定的中世紀，這是遊戲中著名的時代錯置案例之一。",
    castlePrototypeNames: ["順化皇城", "Ngan Gate"],
    castleRealBuildings: [
      { nameZh: "順化皇城", nameEn: "Imperial City of Huế", wikiTitle: "順化皇城", wikiLang: "zh" },
    ],
    uniqueUnitDetails: [
      { name: "藤甲弓兵", nameEn: "Rattan Archer", effect: "步弓兵", note: "「藤甲弓兵」(Rattan Archer)是越南文明的獨有兵種，名稱中的「藤」指的是可編製成護甲或盾牌的藤條材質，遊戲中也據此設定其擁有全遊戲步弓兵中數一數二的穿刺護甲值。維基目前對此單位並未收錄專屬的歷史考據段落，僅能由其裝備設定與越南文明長於步兵、弓箭手作戰的整體形象推知其設計脈絡。" },
      { name: "帝王散兵", nameEn: "Imperial Skirmisher", effect: "散兵", note: "「帝王散兵」(Imperial Skirmisher)承襲了中世紀「散兵」(Skirmisher)的傳統定位：這類輕裝步兵通常部署在主力部隊前方，以弓、投石索或標槍騷擾敵陣、打亂隊形，待雙方主力交鋒前便撤至側翼，也常用於追擊潰散的敵軍，但一旦被重裝步兵正面纏鬥便難以招架。越南文明將其散兵升級為「帝王散兵」，強化其剋制弓箭手的能力，並作為越南文明的團隊加成，分享給除突厥人以外的所有盟友使用。" },
    ],
    uniqueTechDetails: [
      {
        name: "恰特拉傘",
        nameEn: "Chatras",
        effect: "矛象伕生命值 +100",
        note: "「Chatra」（छत्त्र，梵語，字面意思是「傘」）是印度教、耆那教與佛教傳統中具特殊儀式與象徵意義的裝飾物，常作為王室儀仗（regalia）使用，泰國至今仍可見其身影；它通常安置於戰象轎座（howdah）頂端，象徵身分地位，本身並無實戰用途。",
      },
      {
        name: "紙幣",
        nameEn: "Paper Money",
        effect: "伐木工不僅能產生木材，還能緩慢地產生黃金",
        note: "這項科技的命名很可能取材自越南胡朝（Ho dynasty）建立者胡季犛（Ho Quy Ly）在15世紀初推行的貨幣改革，他以紙幣取代金屬硬幣作為交易媒介；不過紙幣本身其實是中國人的發明，因此wiki也指出「貨幣改革」會是更貼切的譯名。",
      },
    ],
    civBonuses: [
      "遊戲開始時顯示敵方城鎮中心位置",
      "經濟升級不須花費木材，且研究速度 +100%",
      "射箭場單位和火矛兵生命值 +20%",
      "徵兵技術免費",
    ],
    teamBonus: "在帝王時代可升級帝王戰矛兵",
  },
  {
    icon: "🚚",
    nameZh: "波希米亞人",
    nameEn: "Bohemians",
    civType: "火藥與僧侶文明",
    region: "中歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：公爵崛起",
    uniqueUnit: "胡斯戰車（Hussite Wagon）",
    uniqueTechs: "堡壘戰術（Wagenburg Tactics）、胡斯改革（Hussite Reforms）",
    desc: "採礦與伐木效率提升，獨有單位胡斯戰車是可移動、可攻擊的防禦馬車，攻守兼具。",
    historicalBasis: [
      { nameZh: "波希米亞王國與波希米亞王冠領地（含胡斯戰爭）", nameEn: "Kingdom of Bohemia & Bohemian Crown Lands — Hussite era", period: "中世紀盛期至 15 世紀胡斯戰爭", note: "文明對應中世紀波希米亞王國與其統轄的「波希米亞王冠領地」（波希米亞本部、摩拉維亞、西利西亞、盧薩蒂亞），並特別呼應 15 世紀的胡斯戰爭（Hussite Wars）。文明圖徽結合波希米亞王室紋章與塔博爾城（Tábor）旗幟——後者帶有胡斯派的聖餐杯符號與白獅圖案；塔博爾正是由激進胡斯派創建，並成為「塔博爾派（Taborites）」的根據地。獨有單位「胡斯戰車（Hussite Wagon）」與「霍夫尼采臼砲（Houfnice）」皆為火藥攻城兵器，直接對應胡斯派著名的戰車工事戰術，隨《Dawn of the Dukes》加入。" },
    ],
    iconTrivia:
      "波希米亞的文明圖徽結合了純紅底的波希米亞王室紋章，以及紅黑配色的塔博爾城旗幟——塔博爾正是由激進的胡斯派（塔博爾派）建立並定都之地，旗上除了白獅圖案外還加入了胡斯派的聖杯符號。這面純紅色紋章在遊戲中也繪於波希米亞城堡建築的正門上方。",
    watermarkTrivia:
      "卡片背景的文明紋章則取自布拉格天文鐘（Prague Astronomical Clock，捷克語稱 Orloj），這座天文鐘於1410年完工，是全世界現存第三古老的天文鐘，也是目前仍在運作中歷史最悠久的天文鐘。",
    castleReference:
      "波希米亞人的專屬城堡是以捷克的卡爾什特茵城堡（Karlštejn）為原型，該城堡由神聖羅馬帝國皇帝暨波希米亞國王查理四世於1348年下令興建，是波希米亞王國最具代表性的哥德式城堡之一。",
    castlePrototypeNames: ["卡爾什特茵城堡 Karlštejn"],
    castleRealBuildings: [
      {
        nameZh: "卡爾什特茵城堡",
        nameEn: "Karlštejn",
        wikiTitle: "Karlštejn",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [
      { name: "胡斯派馬車", nameEn: "Hussite Wagon", effect: "攻城火藥單位", note: "「胡斯派馬車」(Hussite Wagon)重現的是1420年代波希米亞胡斯戰爭中，起義的胡斯教派軍隊所發展出的戰爭馬車戰術：這種馬車車身加裝護板與射擊孔，車上配置火砲或手槍兵、弓弩手，並由持長矛與連枷的步兵掩護，可多輛編組成防禦工事，也可作為陣形支點或鉗形攻勢的火力點。憑藉這種結合早期火藥武器與創新戰術的裝備，多為農民組成的胡斯軍隊得以屢次擊退神聖羅馬帝國規模更大的重騎兵部隊；戰爭結束後，這種戰爭馬車仍持續被波希米亞傭兵作為剋制騎士與步兵的特殊戰術兵器沿用。" },
      { name: "榴彈砲", nameEn: "Houfnice", effect: "攻城火藥單位", note: "「榴彈砲」(Houfnice)之名源自捷克文「houfnice」，此字根「houf」意為「群眾」，而houfnice一詞後來也演變成德文與英文的「榴彈砲」(howitzer)。根據維基記載，這種短管火砲最早在1420至1430年代的胡斯戰爭中被捷克人使用，專門用於近距離朝密集步兵或衝鋒中的重騎兵齊射，藉由猛烈砲火驚嚇敵方戰馬、瓦解隊形。" },
    ],
    uniqueTechDetails: [
      {
        name: "車陣戰術",
        nameEn: "Wagenburg Tactics",
        effect: "火藥單位移動速度 +15%",
        note: "「Wagenburg」為德語詞，字面意為「車陣堡壘」，指用車輛（多為篷車）圍成方陣或圓陣充當臨時防禦工事的戰術，類似英語「circling the wagons」的概念；波希米亞人所使用的捷克語則稱其為「vozová hradba」。這種以火器與篷車結合的車陣戰術，在15世紀胡斯戰爭中因胡斯派軍隊的運用而聞名於歐洲軍事史。",
      },
      {
        name: "胡斯派革新",
        nameEn: "Hussite Reforms",
        effect: "僧侶和修道院科技黃金成本由食物成本取代",
        note: "胡斯派革新（Hussite Reforms，又稱波希米亞宗教改革或捷克宗教改革）是波希米亞王國晚期中世紀至近代早期的一場基督教改革運動，早於16世紀馬丁·路德所發起的宗教改革，訴求改革羅馬天主教會。這場運動持續逾兩百年，對中歐歷史發展影響深遠，被視為近代早期最重要的宗教、社會、思想與政治運動之一。",
      },
    ],
    civBonuses: [
      "採礦營地科技免費",
      "兵工廠和大學木材花費 -100",
      "長槍兵系單位能造成 +25% 的加成傷害",
      "宗教狂熱和神聖思想會影響村民",
      "城堡時代就能擁有化學並訓練火槍兵",
    ],
    teamBonus: "市集工作速度 +80%",
  },
  {
    icon: "🐎",
    nameZh: "波蘭人",
    nameEn: "Poles",
    civType: "騎兵文明",
    region: "中歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：公爵崛起",
    uniqueUnit: "掃棍騎兵（Obuch）",
    uniqueTechs: "什拉赫塔特權（Szlachta Privileges）、列赫遺產（Lechitic Legacy）",
    desc: "城堡造價便宜，農場能提供更多食物，獨有單位掃棍騎兵能無視護甲，是剋制重甲單位的利器。",
    historicalBasis: [
      { nameZh: "中世紀波蘭王國", nameEn: "Medieval Kingdom of Poland", period: "14 世紀起，其後與立陶宛合併", note: "文明對應中世紀波蘭王國，日後與立陶宛大公國合併，共同組成波蘭立陶宛聯邦（隨《Dawn of the Dukes》加入，與立陶宛人同期推出）。文明圖徽取材自 14 世紀波蘭王國的紋章，介面圖像則融合獨有單位「翼騎兵（Winged Hussar，與立陶宛人共用的騎兵線獨有升級）」所戴的西斯查克頭盔，以及獨有單位「奧布赫（Obuch，會削弱目標護甲的步兵）」所持的雙頭戰鎬。波蘭人是全遊戲第一個在黑暗時代即可建造獨有建築的文明。" },
    ],
    iconTrivia: "波蘭的文明圖徽取材自14世紀波蘭王國的紋章。",
    watermarkTrivia:
      "波蘭的文明紋章結合了齊夏格盔（zischägge，翼騎兵所戴的頭盔樣式）與兩把納齊亞克戰斧（獨有單位歐布赫使用的武器），呈現近代波蘭軍事裝備的意象。",
    castleReference:
      "波蘭的城堡是以波蘭南部本津市的本津城堡（Będzin Castle）為原型，始建於13世紀，由卡齊米日三世大帝於1348年完工，曾是波蘭王國、後來波蘭立陶宛聯邦的重要邊防要塞。",
    castlePrototypeNames: ["本津城堡 Będzin Castle"],
    castleRealBuildings: [
      {
        nameZh: "本津城堡",
        nameEn: "Będzin Castle",
        wikiTitle: "本津城堡",
      },
    ],
    uniqueUnitDetails: [
      { name: "奧布奇戰錘兵", nameEn: "Obuch", effect: "步兵", note: "「奧布奇戰錘兵」(Obuch)所持的武器「奧布奇」是一種一端如馬上鎬般尖銳、另一端呈鎚狀的近戰武器，16至18世紀間常為波蘭貴族所使用，握柄長約80至100公分，平時可如手杖般隨身攜帶，除了戰場之外也常被用作決鬥或鬥毆的武器。值得一提的是，根據維基記載，遊戲中單位實際手持的武器造型其實更接近另一種尖端朝外的「納齊亞克」(nadziak)，而非尖端向內彎曲的真正奧布奇，且尺寸也遠大於史實的80至100公分；此外，奧布奇本是貴族專屬武器，遊戲中卻是由造型平凡的普通士兵所持。" },
      { name: "波蘭翼騎兵", nameEn: "Winged Hussar", effect: "騎兵", note: "「波蘭翼騎兵」(Winged Hussar)源自1503年隨巴爾幹流亡戰士移居波蘭、擔任傭兵的輕騎兵部隊，其編制仿效匈牙利驃騎兵(Hussar)；在波蘭國王暨立陶宛大公斯特凡·巴托里(Stephen Báthory，1576–1586年在位)推行軍事改革後，翼騎兵才轉型為裝備精良的重型衝擊騎兵。翼騎兵部隊(husaria)曾在1683年的維也納之戰中發動史上規模最大的騎兵衝鋒，正面衝垮鄂圖曼帝國的火槍部隊，這也是遊戲中翼騎兵對火藥單位擁有攻擊加成的由來；此後翼騎兵持續作為波蘭菁英騎兵的象徵，直到1770年代才正式解編。" },
    ],
    uniqueTechDetails: [
      {
        name: "貴族特權",
        nameEn: "Szlachta Privileges",
        effect: "騎士系單位黃金花費 -60%",
        note: "什拉赫塔（szlachta）是波蘭王國、立陶宛大公國以及後來波蘭立陶宛聯邦的貴族階層，長期在國家政治中占主導地位、握有廣泛政治權力；作為一個階級，什拉赫塔跟西歐傳統的封建貴族有顯著差異。",
      },
      {
        name: "列克提克遺產",
        nameEn: "Lechitic Legacy",
        effect: "偵察騎兵系單位能造成踐踏傷害",
        note: "「Lechitic」源自列赫人（Lechites），是西斯拉夫部落的一支，居住在今日波蘭一帶、使用列赫語支（跟捷克－斯洛伐克語支不同），是現代波蘭人以及已消失的波美拉尼亞人、波拉比亞人最直系的祖先。",
      },
    ],
    civBonuses: [
      "大莊園取代磨坊",
      "村民在封建/城堡/帝王時代時能恢復 10/15/20 生命值",
      "石礦工除了產生石料外還產生黃金",
      "品種和偵查騎兵系單位升級食物花費 -50%",
    ],
    teamBonus: "偵察騎兵對抗遠程士兵時攻擊 +1",
  },
  {
    icon: "🐴",
    nameZh: "勃艮第人",
    nameEn: "Burgundians",
    civType: "騎兵文明",
    region: "西歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：西方領主",
    uniqueUnit: "庫斯提雅騎士（Coustillier）",
    uniqueTechs: "勃艮第葡萄園（Burgundian Vineyards）、法蘭德斯起義（Flemish Revolution）",
    desc: "科技研發速度快，村民生產速度也有提升，獨有單位庫斯提雅騎士連續衝鋒能造成額外傷害。",
    historicalBasis: [
      { nameZh: "勃艮第公國（瓦盧瓦－勃艮第王朝）", nameEn: "Duchy of Burgundy — House of Valois-Burgundy", period: "14–15 世紀鼎盛", note: "文明代表法國東部的勃艮第公國及其後擴張形成的「勃艮第國家」，領地一度涵蓋法國北部大片區域與低地諸國（今荷蘭、比利時、盧森堡）。勃艮第公國在 14、15 世紀由一系列強勢公爵——即「瓦盧瓦－勃艮第王朝」，又稱「西方大公（Grand Dukes of the West）」——治下達到巔峰，領土自北海、荷蘭延伸至今日瑞士。隨《Lords of the West》加入，獨有單位「庫斯提耶騎兵（Coustillier）」擁有強力衝鋒攻擊，呼應勃艮第重裝騎兵的戰場形象。" },
    ],
    iconTrivia:
      "勃艮第的文明圖徽是繪有「勃艮第十字」的盾牌，這是15世紀初勃艮第公國軍隊採用的符號（公國真正的紋章其實是藍金相間的斜紋，據推測是因為太接近西西里人的豪特維爾紋章才改用十字）。這面十字後來隨王室聯姻傳入哈布斯堡與西班牙王室，圖案也縫在勃艮第第一款獨有單位庫斯提雅騎士的外衣上。",
    watermarkTrivia:
      "勃艮第的文明紋章取自瓦盧瓦－勃艮第家族的紋章，該家族自1363年至1482年統治勃艮第公國，其後版圖更擴及阿圖瓦、法蘭德斯、盧森堡、埃諾等地。",
    castleReference:
      "勃艮第的城堡是以比利時布拉班特地區的比爾瑟城堡（Beersel Castle）為原型，由戈弗雷・凡・海勒貝克於1300至1310年間建造，作為布魯塞爾的防禦據點，外圍有寬闊護城河與三座巨大塔樓環繞。",
    castlePrototypeNames: ["比爾瑟城堡 Beersel Castle"],
    uniqueUnitDetails: [
      { name: "馬上輕裝兵", nameEn: "Coustillier", effect: "騎兵", note: "「馬上輕裝兵」(Coustillier)之名源自法語「coustille」，意指一種短劍；這個兵種最初出現於法蘭西，是隸屬於騎士、扈從或武裝扈從麾下「lance fournie」（完整槍隊編制）的低階職業步兵，1445年的法國軍令首次提及此稱謂，其後布列塔尼人與勃艮第人也開始訓練自己的馬上輕裝兵。遊戲中的馬上輕裝兵持長柄鉤刃武器（voulge），但史實上勃艮第馬上輕裝兵多半持長矛作戰；其「蓄力衝鋒」的特殊能力，正呼應了這類輕騎兵先以衝鋒撞擊敵陣、再轉為近戰纏鬥的戰術定位。" },
      { name: "佛萊明民兵", nameEn: "Flemish Militia", effect: "步兵", note: "「佛萊明民兵」(Flemish Militia)重現了12至13世紀法蘭德斯（Flanders）各城市因貿易致富後組織的城市民兵制度：城內成年男子依居住地、後改依行會編組成約600人一隊的「fold」，戰時可合併調動，布魯日（Bruges）一地在14世紀初甚至能集結超過7000人的兵力，主要任務為防守城牆。他們慣用的武器「goedendag」造價低廉卻能有效對付騎兵，1302年法蘭德斯起義軍在「金馬刺戰役」(Battle of the Golden Spurs)中，正是以持goedendag與長矛的步兵重創法王腓力四世的重裝騎兵；戰後起義軍在陣亡騎士遺體上蒐得約500副金馬刺，此役因而得名，遊戲中「金馬刺」成就也是以此命名。" },
    ],
    uniqueTechDetails: [
      {
        name: "勃艮第葡萄園",
        nameEn: "Burgundian Vineyards",
        effect: "農夫除了生產食物，還會緩慢生產黃金",
        note: "勃艮第葡萄園呼應法國勃艮第（布根地）自中世紀以來享譽歐洲的釀酒傳統：羅馬公教的修道院對當地釀酒業影響深遠，最早的葡萄園捐贈紀錄可追溯至587年古特朗國王（Guntram）時期，查理曼時代後教會影響力更形重要。本篤會透過910年創立的克呂尼修道院、以及1098年創立的熙篤會（Cistercians），先後成為勃艮第最大的葡萄園主，熙篤會並於1336年建成著名的沃恩園（Clos de Vougeot），率先發現不同地塊釀出的酒風味各異，奠定了勃艮第「產區」（crus）與「風土」（terroir）概念的基礎。",
      },
      {
        name: "佛萊明革命",
        nameEn: "Flemish Revolution",
        effect: "所有現存村民將轉化為佛萊明民兵",
        note: "「佛萊明革命」的歷史背景，與勃艮第公爵自1384年至1482年統治低地地區（約今比利時、荷蘭、盧森堡）有關，但科技名稱所影射的事件——1323至1328年的佛萊明農民起義——其實發生在勃艮第統治該地之前，屬於時代錯置。科技所代表的佛萊明民兵手持「goedendag」（荷蘭語意為「日安」）長柄棍棒兵器，這正是1302年7月11日科特賴克（Kortrijk）金馬刺之役中，法蘭德斯富庶城市的行會市民擊敗法國騎士所使用的著名武器。",
      },
    ],
    civBonuses: [
      "經濟升級可提早一個時代研發，且食物成本 -40%",
      "馬廄科技成本 -50%",
      "城堡時代即可升級重裝騎士",
      "火藥單位攻擊力 +25%",
    ],
    teamBonus: "聖物除了產生黃金，還會產生食物",
  },
  {
    icon: "🛡️",
    nameZh: "西西里人",
    nameEn: "Sicilians",
    civType: "步兵與騎兵文明",
    region: "南歐",
    architecture: "地中海建築",
    expansion: "世紀帝國II：西方領主",
    uniqueUnit: "士官長（Serjeant）",
    uniqueTechs: "鎖子甲（Hauberk）、第一次十字軍東征（First Crusade）",
    desc: "攻城武器與船隻生命值較高，獨有單位士官長是造價低廉、可大量生產的步兵，適合快速填充陣線。",
    historicalBasis: [
      { nameZh: "西西里—諾曼王國（歐特維爾家族）", nameEn: "Siculo-Norman Kingdom of Sicily — House of Hauteville", period: "11–12 世紀", note: "文明代表源自維京人後裔的諾曼人（Normans）在義大利南部與馬爾他建立的西西里—諾曼政權。文明圖徽是諾曼歐特維爾家族（Hauteville）的鳶形盾紋章——正是該家族在 11、12 世紀統一義大利南部與西西里；介面圖像則取材自西西里國王羅傑二世（Roger II）王宮「諾曼王宮（Palazzo dei Normanni）」大廳中 12 世紀的鑲嵌畫。西西里人是唯一沒有傳統塔樓系（瞭望塔／守衛塔／碉堡）與轟炸塔的文明，以會隨時代升級的「碉堞（Donjon）」取代，隨《Lords of the West》資料片加入。" },
    ],
    iconTrivia:
      "西西里的文明圖徽是一面繪有諾曼豪特維爾家族紋章的風箏盾，這個家族在11、12世紀統一了義大利南部與西西里島；獨有單位士官長使用的也是同款盾牌。",
    watermarkTrivia:
      "西西里的文明紋章取自巴勒莫諾曼王宮中羅傑二世廳的12世紀馬賽克壁畫，展現西西里王國諾曼宮廷的藝術風格。",
    castleReference:
      "西西里的城堡是以義大利卡塔尼亞的烏爾西諾城堡（Castello Ursino）為原型，由神聖羅馬帝國皇帝腓特烈二世於1239至1250年間興建，後來成為「西西里晚禱」事件中西西里議會的所在地。",
    castlePrototypeNames: ["烏爾西諾城堡 Castello Ursino"],
    castleRealBuildings: [
      { nameZh: "烏爾西諾城堡", nameEn: "Castello Ursino", wikiTitle: "Castello Ursino", wikiLang: "en" },
    ],
    uniqueUnitDetails: [{ name: "薩金特衛兵", nameEn: "Serjeant", effect: "步兵", note: "「薩金特衛兵」(Serjeant)之名源自中世紀英法封建制度中的「serjeanty」（扈從役）身分：領主授予土地予某人，交換條件並非典型的騎士義務，而是其他形式的服務，範圍可以從裝備較簡陋的軍役，到僅需繳納鵝隻等實物的輕微勞役都有；其字源為法語sergent，再往上可追溯至拉丁文serviens（服務者）。遊戲中薩金特衛兵的盾牌繪有歐特維爾家族（Hauteville）紋章，即西西里文明的圖示，精銳版頭盔更直接取材自諾曼征服者羅傑一世（Roger Bosso，即Roger I of Sicily）的形象，呼應了西西里王國由諾曼騎士家族一手建立的史實。" }],
    uniqueTechDetails: [
      {
        name: "第一次十字軍東征",
        nameEn: "First Crusade",
        effect: "最多 5 個城鎮中心，每座城鎮中心可生產 5 名薩金特衛兵；更能抵抗招降的單位",
        note: "「第一次十字軍東征」（First Crusade）指1096–1099年間歐洲基督教勢力發動的首次十字軍行動；西西里雖非此役主要戰場，但聖殿騎士團（Templars）、醫院騎士團（Hospitallers）、條頓騎士團（Teutonic Knights）等宗教軍事修會皆曾在西西里落腳。兩位出身南義諾曼貴族的十字軍領袖坦克雷德（Tancred）與安條克的博希蒙德一世（Bohemond I of Antioch）即參與了第一次十字軍東征，並分別在加利利與安條克建立公國。",
      },
      {
        name: "鎖子甲",
        nameEn: "Hauberk",
        effect: "騎士系單位近戰護甲 +1/遠程護甲 +2",
        note: "鎖子甲（Hauberk）指一種長度至少及大腿、附有袖子的鎖甲衫，以鉚接的鐵環環環相扣製成，因所需鐵料與工藝成本高昂，一般步兵鮮少能夠負擔，多為騎士等精銳裝備。11世紀完成的貝葉掛毯（Bayeux Tapestry）是描繪諾曼騎士穿著及膝、前後開衩以便乘馬的鎖子甲樣式最重要的圖像史料之一。",
      },
    ],
    civBonuses: [
      "開始遊戲時 +100 石料",
      "農場升級提供 +125% 額外食物",
      "士兵遭受額外傷害 -40%",
      "可以在黑暗時代建造城樓，取代瞭望塔系建築",
      "防禦工事建造速度 +50%；城鎮中心建造速度 +100%",
    ],
    teamBonus: "運輸船視野 +5，花費 -50%",
  },
  {
    icon: "🏇",
    nameZh: "庫曼人",
    nameEn: "Cumans",
    civType: "騎兵文明",
    region: "中亞",
    architecture: "中亞建築",
    expansion: "世紀帝國II：最後的可汗",
    uniqueUnit: "欽察騎兵（Kipchak）",
    uniqueTechs: "草原畜牧（Steppe Husbandry）、庫曼傭兵（Cuman Mercenaries）",
    desc: "開局附贈額外資源與建築，起步比其他文明更快，獨有單位欽察騎兵連續攻擊能提升射速。",
    historicalBasis: [
      { nameZh: "庫曼—欽察聯盟", nameEn: "Cuman–Kipchak confederation", period: "11–13 世紀（草原地帶）", note: "文明對應歐亞草原上以庫曼人為核心、與欽察人（Kipchaks）、可薩人（Khazars）、佩切涅格人（Pechenegs）、哈薩克人等結盟形成的鬆散聯盟政體。遊戲設計走快攻騎兵路線，開局即可在封建時代建造第二座城鎮中心，獨有單位「欽察人（Kipchak）」是一次齊射多支箭矢的騎射手，隊伍加成「庫曼傭兵」可讓每座城堡免費徵召精銳欽察兵支援隊友，呼應庫曼—欽察部族在中世紀歐亞草原上以傭兵身份活躍於多個政權軍隊中的史實。" },
    ],
    iconTrivia:
      "庫曼的文明圖徽被認為取材自欽察－庫曼武士配戴的面具，不過這個現代普遍的聯想其實缺乏紮實的歷史根據；類似造型的面具在薩珊、塞琉古、古典時期、晚期羅馬、15世紀波斯騎兵乃至蒙古人之間也都能見到蹤跡。遊戲中精銳草原長槍兵配戴的面具造型也與此相似。",
    watermarkTrivia:
      "庫曼的文明紋章取材自庫曼人的石人像（kurgan stelae），這類石雕人像常豎立於歐亞草原上的古代墓塚旁，是欽察草原游牧民族常見的喪葬紀念物。",
    castleReference:
      "庫曼的專屬城堡沒有對應的真實古蹟：一座中亞式城堡，頂部加建奧斯特羅格（Ostrog）式的斯拉夫木柵工事，呈現草原民族築城與斯拉夫傳統疊合的樣貌。",
    uniqueUnitDetails: [{ name: "欽察", nameEn: "Kipchak", effect: "馬騎弓兵", note: "「欽察」(Kipchak)人是活躍於歐亞大草原上的突厥系遊牧民族，最初隸屬西突厥汗國，後與庫曼人（Cumans）結盟形成「欽察—庫曼」聯盟，兩者確切關係至今仍有爭議，中世紀旅行家魯不魯乞（William of Rubruck）的記載甚至前後矛盾，時而視兩者為同一群體、時而視為不同部族。波斯地理學者伊本·胡爾達茲比赫（Ibn Khordadbeh）約於九世紀所著《道里邦國志》已記載其名為「Khipshakh」，顯示這支民族存在已久；如同蒙古人一般，欽察人以騎馬弓射見長，最終同樣被蒙古帝國所征服。遊戲中欽察人的長袍造型參考了一本拜占庭軍事史書籍中庫曼傭兵的插圖，樣式近似蒙古等中亞遊牧民族的傳統服飾「德勒」(deel)。" }],
    uniqueTechDetails: [
      {
        name: "大草原畜牧",
        nameEn: "Steppe Husbandry",
        effect: "偵察騎兵系、草原長矛騎兵和馬騎弓兵訓練速度 +100%",
        note: "「大草原畜牧（Steppe Husbandry）」呼應歐亞大草原（Eurasian Steppe）作為馬匹馴化重要發源地之一的歷史：現有證據顯示，馬匹馴化最早可追溯至約西元前3500年的歐亞草原地帶，其馴化地可能位於黑海—裏海草原（今南俄羅斯與北哈薩克交界處）。庫曼人正是發源自歐亞草原的游牧民族，畜牧（husbandry）是其傳統經濟支柱之一。",
      },
      {
        name: "庫曼傭兵",
        nameEn: "Cuman Mercenaries",
        effect: "團隊所有成員都可以在每個城堡免費訓練 5 名精銳欽察",
        note: "「庫曼傭兵（Cuman Mercenaries）」反映庫曼人歷史上常以軍事協助換取政治利益、甚至直接受雇於周邊國家的傳統：例如庫曼酋長博尼亞克（Boniak）曾協助拜占庭皇帝擊退佩切涅格人入侵，1185年保加利亞反抗拜占庭統治的起義也仰賴庫曼騎兵相助，部分庫曼領袖更因此在其後成立的第二保加利亞帝國中獲得封爵。",
      },
    ],
    civBonuses: [
      "封建時代可以建造一個額外的城鎮中心",
      "騎馬單位在封建/城堡/帝王時代時移動速度 +5/10/15%",
      "射箭場和馬廄的木材花費 -75",
      "封建時代即可建造攻城器製造所生產輕型衝撞車；城堡時代即可生產裝甲衝撞車",
    ],
    teamBonus: "木柵圍牆生命值 +33%",
  },
  {
    icon: "🐎",
    nameZh: "立陶宛人",
    nameEn: "Lithuanians",
    civType: "騎兵與僧侶文明",
    region: "東歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：最後的可汗",
    uniqueUnit: "立陶宛輕騎兵（Leitis）",
    uniqueTechs: "丘陵要塞（Hill Forts）、塔盾（Tower Shields）",
    desc: "騎兵單位帶有對抗遠程攻擊的額外加成，獨有單位立陶宛輕騎兵特別擅長突襲敵方弓箭手。",
    historicalBasis: [
      { nameZh: "立陶宛大公國", nameEn: "Grand Duchy of Lithuania", period: "13 世紀起，16 世紀中與波蘭合併", note: "文明對應由眾多波羅的海部落統一而成的立陶宛大公國——為抵禦條頓騎士團與東斯拉夫人的持續入侵而立國，直至 16 世紀中葉與波蘭王國合併（即之後的波蘭立陶宛聯邦）。歷史上立陶宛軍隊核心為裝備盾牌與標槍的輕騎兵，步兵則多配備多樣武器與大型木盾，主要擔任騎兵的支援角色，遊戲中的獨有科技「聖物加成攻擊（靠修道院聖物提升騎士線與獨有單位攻擊）」呼應立陶宛騎兵與宗教聖物崇拜並重的軍事文化。" },
    ],
    iconTrivia:
      "立陶宛的文明圖徽是一面繪有「格迪米納斯之柱」的塔盾，這個符號源自14至16世紀統治立陶宛的格迪米納斯王朝；獨有單位立陶宛輕騎兵所持的塔盾外型雖與此相似，但並不受同名科技「塔盾」的加成影響。",
    watermarkTrivia:
      "立陶宛的文明紋章是「帕霍尼亞」（Pahonia，又稱維提斯Vytis），為立陶宛大公國歷史上的紋章，描繪一名騎馬持劍的武士；其變體圖案至今仍是立陶宛共和國的國徽。",
    castleReference:
      "立陶宛的專屬城堡外觀近似維爾紐斯城堡（Vilnius Castle），這組城堡建築群坐落於立陶宛首都維爾紐斯，曾是立陶宛大公國的政治核心，其中上城堡的蓋迪米納斯塔至今仍是立陶宛的國家象徵。",
    castlePrototypeNames: ["維爾紐斯城堡 Vilnius Castle"],
    castleRealBuildings: [
      { nameZh: "維爾紐斯城堡群", nameEn: "Vilnius Castle Complex", wikiTitle: "Vilnius Castle Complex", wikiLang: "en" },
    ],
    uniqueUnitDetails: [
      { name: "烈堤司", nameEn: "Leitis", effect: "騎兵", note: "「烈堤司」(Leitis)一詞其實源自拉脫維亞人對立陶宛人的他稱「Leitis」（複數Leičiai）；立陶宛人後來借用這個名稱，轉指一群只效忠立陶宛國家與君主、而非效忠各地貴族的特殊士兵階層。遊戲中烈堤司「無視護甲」的攻擊，呼應中世紀晚期士兵以釘頭錘、戰鎚等鈍器擊碎敵方裝甲的戰術，其戰勝條頓騎士團(Teutonic Knight)、俄羅斯波雅爾(Boyar)等重裝敵人的能力，也象徵了1410年波蘭立陶宛聯軍於格倫瓦德之戰(Battle of Grunwald)擊敗條頓騎士團，以及立陶宛人對莫斯科公國的多次勝績；不過史實上格倫瓦德之戰的立陶宛騎兵其實裝備較輕，反倒是盟友波蘭人才是真正的重裝騎兵。烈堤司頭戴的高聳圓錐形盔甲，是中世紀東歐羅斯、拜占庭、波蘭等地繪畫與出土文物中常見的樣式。" },
      { name: "波蘭翼騎兵", nameEn: "Winged Hussar", effect: "騎兵", note: "「波蘭翼騎兵」(Winged Hussar)重現了16至18世紀波蘭與波蘭立陶宛聯邦最具代表性的騎兵兵種。其雛形源自1503年來自巴爾幹的流亡傭兵所組成的匈牙利式輕騎兵，經波蘭國王暨立陶宛大公斯特凡·巴托里(Stephen Báthory，1576–1586在位)的軍事改革後，蛻變為身披重甲的衝擊騎兵，並以背後裝飾性的羽翼聞名。1683年的維也納之戰(Battle of Vienna)中，翼騎兵發動了歷史上規模最大的一次騎兵衝鋒，協助擊潰圍城的鄂圖曼火槍部隊，成為波蘭騎兵史上最輝煌的一頁；遊戲中翼騎兵對火藥單位的額外傷害加成，正是向這場戰役致敬。翼騎兵直到1770年代才正式解散，始終是波蘭騎兵中地位最崇高的精銳。" },
    ],
    uniqueTechDetails: [
      {
        name: "山寨",
        nameEn: "Hill Forts",
        effect: "城鎮中心射程 +3",
        note: "立陶宛境內的山寨（piliakalniai，hillfort）數量遠多於鄰國，總數近千座；最早可追溯至西元前1千紀，黃金時期落在13世紀至15世紀初，正值立陶宛與條頓騎士團長期交戰的年代，克爾納韋（Kernavė）等山寨更曾是立陶宛公國權力中心。",
      },
      {
        name: "塔盾",
        nameEn: "Tower Shields",
        effect: "長槍兵系單位和矛兵遠程護甲 +2",
        note: "立陶宛步兵與遠程部隊常使用大型盾牌，部分為全身長度、帶有中央棱脊、功能類似塔盾（pavise）；立陶宛大公國使用的這類盾牌上常繪有其國家象徵——格迪米納斯王朝（Gediminids）的「格迪米納斯之柱」（Pillars of Gediminas）紋章。",
      },
    ],
    civBonuses: [
      "每座城鎮中心提供 +100 食物",
      "長槍兵系單位和矛兵移動速度 +10%",
      "每駐守一件聖物，騎士和烈堤司攻擊 +1 (最高 +4)",
    ],
    teamBonus: "修道院工作速度 +20%",
  },
  {
    icon: "🏹",
    nameZh: "韃靼人",
    nameEn: "Tatars",
    civType: "馬騎弓兵文明",
    region: "中亞",
    architecture: "中亞建築",
    expansion: "世紀帝國II：最後的可汗",
    uniqueUnit: "怯薛軍（Keshik）",
    uniqueTechs: "絲綢鎧甲（Silk Armor）、帖木兒攻城術（Timurid Siegecraft）",
    desc: "資源採集點附近可獲得額外資源加成，獨有單位怯薛軍升級單位時能免費獲得金幣。",
    historicalBasis: [
      { nameZh: "金帳汗國與帖木兒帝國", nameEn: "Golden Horde & Timurid Empire", period: "13–15 世紀", note: "文明對應中亞多個突厥－蒙古系政權，主要以帖木兒帝國與金帳汗國（Golden Horde）為原型—— 後者正是今日多數「韃靼人（Tatars）」族群的直接歷史源頭。遊戲中韃靼人是唯一的「遊牧草原文明」，也是唯一擁有火槍兵的中亞文明；雖然金帳汗國本身在火器普及前便已瓦解，但其繼承政權（如克里米亞汗國、卡辛汗國）以及帖木兒帝國都延續至近代早期並已配備火藥武器，因此設定上有一定的時代依據。場景編輯器中的英雄角色帖木兒（Tamerlane）、巴布爾（Babur）等皆以韃靼人為文化原型。" },
    ],
    iconTrivia:
      "韃靼的文明圖徽取材自金帳汗國的印記「塔姆加」（Tamga）；歷史上金帳汗國與遊戲中韃靼所代表的帖木兒帝國互為敵對，但韃靼人其實同時出現在雙方陣營之中，這個選擇也呼應了這層微妙的歷史關係。",
    watermarkTrivia:
      "韃靼的文明紋章取自帖木兒帝國建築古蹟沙伊靜達陵墓群（位於撒馬爾罕）牆面上的幾何鑲嵌圖紋「基利赫」（girih）。嚴格來說這屬於帖木兒帝國而非韃靼（金帳汗國）的建築藝術，遊戲將帖木兒的戰役歸於韃靼文明，其實是歷史上的一項誤植。",
    castleReference:
      "韃靼人的專屬城堡與阿富汗的赫拉特城塞（Herat Citadel）有部分建築相似之處，尤其是圓形塔樓與牆體元素；這座城塞坐落於絲路要衝赫拉特，曾在帖木兒帝國時期經歷大規模重建。",
    castlePrototypeNames: ["赫拉特城塞 Herat Citadel"],
    uniqueUnitDetails: [
      { name: "怯薛", nameEn: "Keshik", effect: "突擊騎兵系", note: "「怯薛」(Keshik，蒙古語意為「受祝福者」)是成吉思汗親自創立的精銳親衛軍，最初由蒙古勇士中千挑萬選而來，擔任大汗的貼身護衛；隨著蒙古帝國擴張，怯薛的成員也逐漸涵蓋多個民族，成為各地蒙古貴族與受蒙古影響政權的精銳侍衛。內蒙古地區的「希熙格騰」(Hishigten)族群，相傳即為怯薛的後裔；印度蒙兀兒帝國皇帝的親衛隊同樣沿用了「怯薛」之名。遊戲中怯薛擊殺敵軍可獲得金幣的能力，呼應了金帳汗國（Golden Horde，蒙古帝國的繼承汗國之一）對基輔羅斯諸公國及東歐附庸地區發動懲罰性劫掠、強徵貢賦的歷史，也呼應了帖木兒（Tamerlane）血腥征伐的掠奪傳統。" },
      { name: "火焰駱駝", nameEn: "Flaming Camel", effect: "攻城騎兵", note: "「火焰駱駝」(Flaming Camel)的原型雖未見於獨立的歷史條目，但透過解鎖科技「帖木兒攻城術」(Timurid Siegecraft)與韃靼人戰役《帖木兒》(Tamerlane)第四關「印度斯坦蘇丹」(Sultan of Hindustan)的劇情，可清楚看出其歷史脈絡：1398年帖木兒（Tamerlane）揮軍入侵德里蘇丹國時，最大的威脅正是敵陣中令戰馬望而生畏的大批戰象，據史料記載，帖木兒因而命人將浸油乾草綁縛於駱駝背上並縱火，驅趕牠們衝向敵方象陣，使象群受驚潰亂，最終順利攻陷德里。此戰的成就名稱「熊熊野火」(Raging Wildfire)，正是向這段以火駝破象陣的奇襲戰術致敬。" },
    ],
    uniqueTechDetails: [
      {
        name: "絲護甲",
        nameEn: "Silk Armor",
        effect: "偵察騎兵系、草原長矛騎兵、馬騎弓兵近戰護甲 +1、遠程護甲 +1",
        note: "蒙古（Mongol）甲冑歷史悠久，融合了中國、中東與中亞風格，多為鱗甲或札甲，以硬化皮革與鐵片綴合在織物襯底上，襯底有時使用絲綢。相傳成吉思汗（Genghis Khan）曾下令麾下騎兵配戴絲質內衣，因箭矢射入絲綢時絲綢不會被扯破，而是隨箭鏃一起嵌入傷口，之後只需輕輕撥開絲綢即可取出，不必像一般作法那樣直接切開或把箭貫穿肢體取出，其防護效果近似歐洲與拜占庭士兵所穿的棉甲（Gambesons）。",
      },
      {
        name: "帖木兒攻城術",
        nameEn: "Timurid Siegecraft",
        effect: "巨型投石機射程 +2",
        note: "帖木兒帝國（Timurid Empire）軍隊素以大量運用拋石類攻城武器聞名，這類武器通常用來轟擊城市、牽制守軍，同時讓帖木兒工兵得以靠近城牆進行爆破、開闢突破口；大馬士革（Damascus）與士麥那（Smyrna）之圍等戰事都曾使用這種戰術。",
      },
    ],
    civBonuses: [
      "牲畜可持續收集食物 +50%",
      "居高臨下戰鬥時，單位造成的傷害 +25%",
      "從城堡時代開始新建造的城鎮中心會產生 2 隻綿羊",
      "拇指環、安息人戰術免費",
    ],
    teamBonus: "馬騎弓兵視野 +2",
  },
  {
    icon: "⚔️",
    nameZh: "保加利亞人",
    nameEn: "Bulgarians",
    civType: "步兵與騎兵文明",
    region: "東歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：最後的可汗",
    uniqueUnit: "柯尼克騎兵（Konnik）",
    uniqueTechs: "馬鐙（Stirrups）、巴蓋恩斯（Bagains）",
    desc: "步兵相關科技可以提前研發，獨有單位柯尼克騎兵能在近戰與遠程形態間切換，戰術彈性高。",
    historicalBasis: [
      {
        nameZh: "第一保加利亞帝國",
        nameEn: "First Bulgarian Empire",
        period: "681–1018 年",
        note: "由保加爾人與南斯拉夫人結盟建立，鮑里斯一世與西美昂大帝治下達到文化與領土巔峰，後亡於拜占庭。",
      },
      {
        nameZh: "第二保加利亞帝國",
        nameEn: "Second Bulgarian Empire",
        period: "1185–1396 年",
        note: "拜占庭統治下阿森與彼得領導起義復國而建立，直到鄂圖曼入侵前都是巴爾幹半島的主導強權；文明代表的是橫跨兩個帝國時期的整體保加利亞認同，而非單一政權。",
      },
    ],
    iconTrivia:
      "決定版中保加利亞人的文明圖徽取材自希什曼王朝（House of Shishman）的紋章，該王朝是保加利亞歷史上最後一個本土王朝，統治著第二保加利亞帝國，直到末代沙皇伊凡·希什曼（Ivan Shishman）在位期間被鄂圖曼帝國征服。",
    watermarkTrivia:
      "保加利亞的文明紋章是「普利斯卡玫瑰花飾」，普利斯卡是保加利亞第一帝國最初的首都，這個圖案同時也被用作伊瓦伊洛戰役的圖示。",
    castleReference:
      "保加利亞的專屬城堡（2025年4月更新後採用）是以保加利亞維丁市的巴巴維達城堡（Baba Vida）為設計原型，這是保加利亞現存最完整的中世紀要塞。",
    castlePrototypeNames: ["巴巴維達城堡 Baba Vida"],
    castleRealBuildings: [
      {
        nameZh: "巴巴維達城堡",
        nameEn: "Baba Vida",
        wikiTitle: "Baba Vida",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [{ name: "保加利亞騎兵", nameEn: "Konnik", effect: "騎兵", note: "「保加利亞騎兵」(Konnik)在保加利亞語、俄語等斯拉夫語言中意即單純的「騎士／騎手」。自7世紀阿斯帕魯赫(Asparukh)率原保加爾人南下多瑙河三角洲建國以來，全副武裝、配備多樣兵器的重裝騎兵便一直是保加利亞軍隊的核心戰力，令拜占庭帝國屢屢受挫，也讓保加利亞軍隊在整個中世紀的巴爾幹半島上都令人聞風喪膽。遊戲中Konnik的造型設計參考了保加利亞著名的「馬達拉騎士浮雕」(Madara Rider)，這座鑿刻於懸崖峭壁上的巨型騎士石像，是保加利亞第一帝國時期遺留至今最具代表性的歷史遺跡之一。" }],
    uniqueTechDetails: [
      {
        name: "馬鐙",
        nameEn: "Stirrups",
        effect: "騎兵攻擊速度 +33%",
        note: "馬鐙（stirrup）能大幅提升騎手的穩定性，常被視為火藥出現之前戰爭史上最重要的發明之一，也被稱為繼戰車、馬鞍之後騎兵裝備的第三次革命性演進。馬鐙最早的雛形出現於印度，其後中國於4世紀的晉朝發展出成對馬鐙；西元7世紀，經由阿瓦爾人（Avars）與保加爾人（Bulgars）等中亞遊牧民族，馬鐙由中國逐步傳播至歐洲，考古上最早的證據見於匈牙利7世紀阿瓦爾人墓葬。",
      },
      {
        name: "協議",
        nameEn: "Bagains",
        effect: "民兵系單位近戰護甲 +5",
        note: "「Bagains」一詞源自「bagain」（багаин）的英語化複數形式，是保加爾語（Bulgar）中的貴族頭銜，指第一保加利亞帝國（First Bulgarian Empire）7至8世紀時最低階的指揮官；到了9世紀，Bagain已晉升為地位高於平民、但仍低於「Boila」（後演變為斯拉夫語系「Boyar／波雅爾」一詞）等高階貴族的軍事階層，負責統率小型軍事分隊並掌管重型盔甲與頭盔的維護、儲存。",
      },
    ],
    civBonuses: [
      "民兵系單位升級免費",
      "兵工廠和攻城器製造所科技食物費用 -50%",
      "城鎮中心石料費用 -50%",
      "城堡時代可建造營壘",
    ],
    teamBonus: "兵工廠工作速度 +80%",
  },
  {
    icon: "🏹",
    nameZh: "亞美尼亞人",
    nameEn: "Armenians",
    civType: "步兵與海軍文明",
    region: "高加索",
    architecture: "高加索建築",
    expansion: "世紀帝國II：山地王者",
    uniqueUnit: "複合弓兵（Composite Bowman）／戰僧（Warrior Priest）",
    uniqueTechs: "奇里乞亞艦隊（Cilician Fleet）、費雷特斯（Fereters）",
    desc: "在凡湖、塞凡湖與烏爾米耶湖一帶的山地重建祖傳王國，獨有單位複合弓兵能貫穿厚重護甲，戰僧則能一邊作戰一邊治療友軍。",
    historicalBasis: [
      { nameZh: "巴格拉提德亞美尼亞與奇里契亞亞美尼亞王國", nameEn: "Bagratid Armenia & Cilician Armenia (Kingdom of Cilicia)", period: "9–14 世紀", note: "隨《The Mountain Royals》加入，以巴格拉提德亞美尼亞與其後遷徙至地中海沿岸建立的 奇里契亞亞美尼亞王國（Kingdom of Cilicia，又稱「小亞美尼亞」）為核心原型——文明重心特別放在後者，而非今日亞美尼亞本土的中世紀王國。獨有單位「複合弓兵（Composite Bowman）」是能無視護甲的步射手，「戰僧（Warrior Priest）」則可攜帶聖物並治療友軍，呼應奇里契亞亞美尼亞地處東西方文化交會、兼具軍事與宗教特色的歷史定位。" },
    ],
    iconTrivia:
      "亞美尼亞的文明圖徽源自巴格拉圖尼王朝的家族紋章，該王朝約於西元885年至1045年間統治亞美尼亞。",
    watermarkTrivia: "亞美尼亞的文明紋章是「太陽十字」（Arevakhach），一個歷史悠久的亞美尼亞民族與文化象徵符號。",
    castleReference:
      "亞美尼亞的城堡是以西里西亞亞美尼亞王國的雷翁城堡（土耳其語稱Yılankale，意為「蛇堡」）為原型，該城堡位於今土耳其境內，是亞美尼亞王國在西里西亞時期保存最完整的要塞之一。",
    castlePrototypeNames: ["雷翁城堡 Yılankale"],
    castleRealBuildings: [
      { nameZh: "雷翁城堡", nameEn: "Yılankale", wikiTitle: "Yılankale", wikiLang: "en" },
    ],
    uniqueUnitDetails: [
      { name: "複合弓箭手", nameEn: "Composite Bowman", effect: "弓兵", note: "歷史上亞美尼亞軍隊其實以精銳的貴族重裝騎兵「艾魯茲」(Ayrudzi)聞名，但由於同盟文明喬治亞人已擁有獨有騎兵「莫納斯帕」(Monaspa)，遊戲設計便改以「複合弓箭手」(Composite Bowman)做為亞美尼亞的獨有步兵。據記載，11世紀塞爾柱突厥人大舉入侵時，亞美尼亞人開始大量編入複合弓部隊以對抗游牧騎兵；複合弓箭手也可能是向後世鄂圖曼軍隊中亞美尼亞裔弓箭兵致敬。相傳9世紀的塞凡湖之戰(Battle of Sevan)中，亞美尼亞國王阿肖特二世（Ashot II）僅憑70名弓箭手便擊潰千人規模的薩吉德(Sajid)軍隊，這場以寡擊眾的戰役也可能是此單位的靈感來源之一。" },
      { name: "戰鬥祭司", nameEn: "Warrior Priest", effect: "步兵", note: "中世紀東正教與天主教教規皆嚴禁神職人員親自參戰，至多僅能持棍棒自衛，但歷史上仍留下東正教教士挺身作戰、保衛家園的記載，最著名的例子是俄羅斯教士佩列斯維特(Alexander Peresvet)；遊戲中「戰鬥祭司」(Warrior Priest)的設定即呼應了這類為信仰而戰的僧侶形象。此外，451年的阿瓦拉伊爾之戰(Battle of Avarayr)中，亞美尼亞貴族瓦爾丹·馬米科尼揚(Vardan Mamikonian)為捍衛基督信仰、抵抗薩珊波斯帝國強迫改宗瑣羅亞斯德教的政策而戰死沙場，至今仍是亞美尼亞民族精神的重要象徵，也呼應了戰鬥祭司做為信仰守護者的形象。值得一提的是，戰鬥祭司的造型其實取材自喬治亞赫夫蘇列季(Khevsureti)地區傳統男性服飾「samkhedroni」，而非亞美尼亞本地服飾。" },
    ],
    uniqueTechDetails: [
      {
        name: "奇里乞亞艦隊",
        nameEn: "Cilician Fleet",
        effect: "爆破船爆破半徑 +20%，戰船系單位和德羅蒙戰艦射程 +1",
        note: "亞美尼亞這個文明的設計原型是巴格拉圖尼王朝亞美尼亞（Bagratid Armenia）與奇里乞亞亞美尼亞王國（Cilician Armenia）；後者位於地中海東岸的奇里乞亞（今土耳其安納托利亞南部），與內陸的亞美尼亞高原本土不同，是一個瀕海王國，得以維持港口與艦隊，並與十字軍國家及地中海貿易網絡往來，這項科技的名稱即取自這段歷史脈絡。",
      },
      {
        name: "費雷特斯",
        nameEn: "Fereters",
        effect: "長槍兵系單位以外步兵生命值 +30、戰鬥祭司治療速度 +100%",
        note: "「Fereter」意指用來安放聖髑（relics）的聖龕，通常為可移動式，字源可追溯至希臘語 φέρετρον（pheretron，意為「棺、靈柩、擔架」），經拉丁語 feretrum 演變而來，是中世紀基督教會（包括亞美尼亞使徒教會）常見用來盛裝、奉迎聖人遺物的器物。",
      },
    ],
    civBonuses: [
      "驢車成本 -25%",
      "驢車科技效果 +40%",
      "可提前一個時代使用長槍兵和民兵系單位的升級 (裝甲步兵除外)",
      "首座強化教堂獲得免費聖物",
      "戰船系單位和德羅蒙戰艦發射額外弩箭",
    ],
    teamBonus: "步兵視野 +2",
  },
  {
    icon: "🏔️",
    nameZh: "喬治亞人",
    nameEn: "Georgians",
    civType: "防禦和騎兵文明",
    region: "高加索",
    architecture: "高加索建築",
    expansion: "世紀帝國II：山地王者",
    uniqueUnit: "莫納斯帕（Monaspa）",
    uniqueTechs: "斯萬塔樓（Svan Towers）、阿茲瑙里騎兵（Aznauri Cavalry）",
    desc: "在高加索山脈的庇護下建立堅韌的王國，善用崎嶇地形抵禦外敵，獨有單位莫納斯帕是數量越多、戰力越強的壯碩騎兵。",
    historicalBasis: [
      { nameZh: "喬治亞王國（巴格拉季昂尼王朝）", nameEn: "Kingdom of Georgia — Bagrationi dynasty", period: "中世紀盛期", note: "隨《The Mountain Royals》與亞美尼亞人同批加入，以位於高加索山脈的喬治亞王國、及其統治的 巴格拉季昂尼王朝（Bagrationi dynasty）為原型。遊戲將喬治亞人設計為騎兵與防禦文明：獨有建築「斯萬塔樓（Svan Towers）」會造成貫穿傷害，單位與建築在高地作戰時可獲得更大的地形減傷加成，直接呼應高加索山區易守難攻的地理特性；獨有單位「莫納斯帕（Monaspa）」是週遭有騎士線友軍時會變強的騎兵，呼應喬治亞黃金時代重騎兵部隊的戰術傳統。" },
    ],
    iconTrivia:
      "喬治亞的文明圖徽取材自耶路撒冷十字，這個符號也出現在現今喬治亞國旗上；獨有單位莫納斯帕的盾牌上同樣繪有耶路撒冷十字。",
    watermarkTrivia:
      "喬治亞的文明紋章描繪聖瑪馬斯騎獅的場景，典故出自他的聖徒傳說；現存最早的圖像參考見於喬治亞格拉提修道院一幅14至15世紀的聖瑪馬斯騎獅圓形畫作。",
    castleReference:
      "喬治亞的城堡是以喬治亞南部的阿哈爾齊赫城堡（Akhaltsikhe Castle，亦稱Rabati）為原型，這座中世紀要塞最早可追溯至9世紀。",
    castlePrototypeNames: ["阿哈爾齊赫城堡 Akhaltsikhe Castle"],
    uniqueUnitDetails: [{ name: "莫納斯帕騎兵", nameEn: "Monaspa", effect: "騎兵", note: "「莫納斯帕騎兵」(Monaspa)之名源自喬治亞語「mona-spa」，意指喬治亞國王大衛四世（David IV，1089–1125在位，人稱「建設者大衛」）於1118至1120年間軍政改革中所創立的精銳王室衛隊，成員多來自下層貴族與傭兵。大衛四世藉由整編中央常備軍力，一舉扭轉了喬治亞長期受塞爾柱突厥侵擾的頹勢，也奠定了喬治亞黃金時代的軍事基礎；遊戲中莫納斯帕騎兵集結成群時攻擊力大幅提升的能力，正反映了這支精銳親衛部隊做為王權核心武力的重要地位。" }],
    uniqueTechDetails: [
      {
        name: "斯萬塔",
        nameEn: "Svan Towers",
        effect: "防禦建築攻擊 +2，瞭望塔系建築能造成穿透傷害",
        note: "斯萬塔（Svan Towers）是喬治亞歷史地區斯萬提亞（Svaneti）特有的防禦性塔樓民居，主要興建於9至12世紀喬治亞黃金時代，是當地獨有的建築形式。",
      },
      {
        name: "阿茲諾騎兵",
        nameEn: "Aznauri Cavalry",
        effect: "騎兵單位佔用人口空間減少 20%",
        note: "阿茲瑙里（Aznauri）是喬治亞貴族體系中位階最低的一級，15世紀以後屬於依附型貴族，地位介於平民與大貴族（王公）之間；相較於大貴族對國王的效忠常較為鬆散，阿茲瑙里與其領主之間的從屬關係反而更為緊密穩固。",
      },
    ],
    civBonuses: [
      "從一輛驢車開始",
      "單位和建築居高臨下戰鬥時傷害 -15%",
      "騎馬單位在封建/城堡/帝王時代時每分鐘恢復生命值 2/8/14 點",
      "強化教堂讓半徑 9 格內的村民工作效率 +10%",
    ],
    teamBonus: "建築修復成本 -25%",
  },
  {
    icon: "🛡️",
    nameZh: "蜀國",
    nameEn: "Shu",
    civType: "弓兵與攻城文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：三國",
    uniqueUnit: "戰車（War Chariot）",
    uniqueTechs: "蟠蛇陣（Coiled Serpent Array）、連弩匣（Bolt Magazine）",
    desc: "劉備率領結義兄弟在內戰中奮戰、意圖復興漢室，是《三國》資料片登場的三大文明之一。",
    historicalBasis: [
      { nameZh: "蜀漢", nameEn: "Shu Han", period: "三國時期，221–263 年", note: "隨《The Three Kingdoms》（2025 年 5 月上線）加入，對應三國時期的蜀漢政權。專屬戰役《Liu Bei（劉備）》描寫草鞋出身的劉備與義結金蘭的兄弟們，在血腥內戰中試圖匡扶搖搖欲墜的漢室，是三國陣營中「為百姓奮鬥的草根英雄」形象代表。文明歸類為弓兵與攻城文明，獨有單位「白毦兵（White Feather Guard）」是能減緩目標速度的步兵，「衝車弩（War Chariot）」則是能連射弩箭齊射的攻城載具。三國三文明在美術上沿用中國人的整體風格，僅城堡造型獨立設計。" },
    ],
    iconTrivia:
      "蜀國的文明圖徽與蜀國戰役中玩家的代表色都是綠色，這也是《真・三國無雙》系列作品中蜀國陣營的慣用代表色。",
    watermarkTrivia: "蜀國的文明紋章描繪一條戰國時期（Warring States period）風格的玉龍。玉器雕琢在中國先秦貴族文化中地位崇高，玉龍造型常見於當時的佩飾與禮器，象徵尊貴身分與祥瑞寓意。",
    uniqueUnitDetails: [
      { name: "白羽衛", nameEn: "White Feather Guard", effect: "步兵", note: "「白羽衛」(White Feather Guard，史稱「白毦兵」或「白耳兵」)是三國時期蜀漢的精銳部隊，主要職責是擔任開國君主劉備的親衛軍。221年劉備為替義弟關羽復仇、奪回荊州而親征東吳時，正是由白羽衛隨侍護駕，只是此役最終在夷陵之戰中慘敗。遊戲中白羽衛手持的兵器「戟」(Ji)，是結合矛頭與戈（勾啄兵器）於一體的複合長柄兵器，其「使敵人遲緩」的特殊能力也呼應了戟兼具刺、勾、啄多種攻擊方式的實戰特性。" },
      { name: "戰車", nameEn: "War Chariot", effect: "攻城武器", note: "遊戲設計者也坦言，「戰車」(War Chariot)做為蜀國獨有攻城武器，在史實上其實帶有時代錯置的色彩：自戰國時代以降，戰車已因不敵騎兵與遠程兵種而逐漸被淘汰，三國時期戰車多半僅用於運輸或作為指揮車，加上蜀漢立國的四川、雲南一帶山地縱橫、河谷密布，地形本就不利戰車作戰。此單位可能的原型是傳說由軍師諸葛亮發明的「武侯車」，一種搭載自動連發弩機的移動式戰爭機具，這也呼應了諸葛亮改良連弩（即遊戲中「諸葛連弩」(Chu Ko Nu)原型）的傳說事蹟。" },
      { name: "劉備", nameEn: "Liu Bei", effect: "英雄", note: "「劉備」在遊戲中是蜀國的英雄單位，其「保護人民」光環技能會持續治癒周遭友軍，呼應了他在史書與《三國演義》中素以仁德愛民著稱的形象——移動語音「以德服人」正是出自他的處世信條。劉備雖是漢室宗親，早年卻家道中落，一度靠與母親編織草鞋維生，直到184年黃巾之亂爆發才嶄露頭角，並與關羽、張飛結為異姓兄弟，即著名的「桃園結義」。他輾轉依附多位諸侯，於赤壁之戰後崛起，其後奪取益州、攻克漢中，於219年自稱漢中王，221年正式稱帝、建都成都，史稱蜀漢；同年他率白羽衛親征東吳為關羽復仇，卻在夷陵之戰中慘敗，223年病逝。" },
    ],
    uniqueTechDetails: [
      {
        name: "盤蛇陣",
        nameEn: "Coiled Serpent Array",
        effect: "長槍兵系和白羽衛在靠攏時獲得額外生命值",
        note: "「盤蛇陣」（Coiled Serpent Array）之名源自中國古代兵法中八卦陣（Baguazhen）所記載的「蛇盤陣」隊形，是傳統陣法中利用士兵環繞聚攏、彼此掩護支援的一種佈陣方式，呼應此科技中單位靠攏成群即可獲得額外生命值加成的設計。",
      },
      {
        name: "弩箭匣",
        nameEn: "Bolt Magazine",
        effect: "弓兵系、戰車和樓船能發射額外箭矢",
        note: "維基上未提供這項科技命名由來的歷史考據，並非特定歷史事件或人物的專有名稱。就字面而言，「bolt」在英文中泛指弩弓所發射的箭矢（弩箭），「magazine」則指彈藥（或箭矢）的儲存與供給裝置，兩者合起來只是描述遊戲中弓兵系、戰車與樓船能額外發射箭矢的機制，並非影射特定史實或文物。",
      },
    ],
    civBonuses: [
      "伐木工除了能生產木材外還能生產食物",
      "射箭場和兵工廠的射箭單位科技成本 -25%",
      "攻城武器與攻城戰艦在城堡/帝王時代的移動速度 +10/15%",
    ],
    teamBonus: "步弓兵視野 +2",
    castleReference:
      "蜀國的城堡設計參考「塢堡」（塢壁）——一種自漢代延續至魏晉南北朝時期，用來抵禦外族與亂事侵擾的堡壘式莊園建築。",
    castlePrototypeNames: ["塢堡"],
  },
  {
    icon: "🐯",
    nameZh: "魏國",
    nameEn: "Wei",
    civType: "騎兵文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：三國",
    uniqueUnit: "虎騎兵（Tiger Cavalry）",
    uniqueTechs: "屯田（Tuntian）、明光鎧（Ming Guang Armor）",
    desc: "曹操從騎兵統帥崛起，成為掌控中國朝廷的真正權力核心，獨有單位虎騎兵會隨著擊殺敵軍不斷升級變強。",
    historicalBasis: [
      { nameZh: "曹魏（及北魏鮮卑拓跋氏）", nameEn: "Cao Wei — with elements of the Xianbei Tuoba Wei", period: "三國時期，220–266 年", note: "隨《The Three Kingdoms》加入，以三國時期的曹魏政權為核心原型，並融合南北朝時期鮮卑拓跋氏建立的北魏元素。文明由梟雄曹操領銜——他從一介騎兵將領崛起，最終成為漢朝背後真正的掌權者。曹操在遊戲中亦以英雄單位形式出現：擁有被動技能「皇帝詔令（Emperor's Decree）」，可提升週遭軍事單位約 8.7% 的攻速，且免疫策反、全場僅能擁有一位。玩家操作魏國時即扮演曹操，以龐大騎兵軍團與權謀策略稱霸中原。" },
    ],
    iconTrivia:
      "魏國的文明圖徽／紋章以藍色為主色調，這也是《真・三國無雙》系列作品中魏國陣營的慣用代表色。",
    watermarkTrivia:
      "魏國的文明紋章取材自中國傳統的鳳凰圖案，此類紋樣常見於古代建築屋樑彩繪之中。鳳凰在中國文化裡象徵祥瑞與尊貴，常與龍相對，分別代表后妃與帝王的意象。",
    castleReference:
      "魏國的城堡是以鄴城「銅雀台」的現代重建樣貌為參考原型；銅雀台為曹操於西元210年在鄴城所建，作為賦詩言志、彰顯功業之用。",
    castlePrototypeNames: ["銅雀台"],
    uniqueUnitDetails: [
      { name: "虎賁騎", nameEn: "Tiger Cavalry", effect: "騎兵", note: "「虎賁騎」的英文名稱直譯為「虎與豹騎兵」，根據維基記載，這是取材自三國時期曹魏的精銳騎兵部隊「虎豹騎」，由曹操麾下猛將曹純、曹休等曹氏子弟先後統領，以驍勇善戰著稱，屢次在關鍵戰役中擔任曹操軍中的機動突擊主力。遊戲中虎賁騎每擊殺一名敵軍即可疊加生命值與攻擊力加成（最多四次），呼應史料中虎豹騎作為曹魏最精銳部隊的形象。若曹操本人在場，虎賁騎還能獲得額外攻速加成，重現曹操與麾下精銳並肩作戰的歷史連結。" },
      { name: "鮮卑劫掠者", nameEn: "Xianbei Raider", effect: "騎馬弓兵", note: "「鮮卑劫掠者」得名自鮮卑，一個約於西元前300年至西元300年間稱雄歐亞草原東部的原始蒙古語系游牧民族，其後裔曾建立北魏、吐谷渾、柔然汗國等政權，並被維基記載為契丹與蒙古人的祖先之一。作為魏（曹魏）的獨有兵種，鮮卑劫掠者反映了漢末三國時期中原政權與北方鮮卑部族之間的軍事互動——鮮卑騎兵向以騎射見長，常為中原政權所倚重或徵召。遊戲中該兵種擅長騎射突襲、對步兵有額外傷害，正呼應這段草原騎射民族的歷史脈絡。" },
      { name: "曹操", nameEn: "Cao Cao", effect: "英雄", note: "曹操（155–220年），字孟德，是東漢末年著名的政治家、軍事家與詩人，長年實際掌控北方政權；其子曹丕篡漢稱帝後追尊他為魏武帝，「魏」之國號正由此而來。曹操亦以文學造詣聞名，傳世詩作《短歌行》、《觀滄海》等展現亂世梟雄的另一面，遊戲中曹操施展技能時吟詠的台詞即出自《觀滄海》。中文俗諺「說曹操，曹操到」（意近英語「說到魔鬼，魔鬼就來」）也源自他用兵神速、行事雷厲風行的歷史形象；遊戲中曹操作為魏國英雄單位，其光環技能可提升周遭軍事單位的攻擊速度，呼應其用兵迅捷的統帥風範。" },
    ],
    uniqueTechDetails: [
      {
        name: "屯田制",
        nameEn: "Tuntian",
        effect: "士兵被動生產食物",
        note: "「屯田制（Tuntian）」是中國古代由國家主導、讓軍隊或百姓於邊疆及戰略要地墾殖以自給軍糧的制度，東漢末年曹操在許昌一帶大規模推行屯田，以解決長年征戰下的糧食短缺問題，這項政策後來成為曹魏立國的重要經濟基礎。維基百科目前並未針對這個科技命名另闢歷史考據段落，此處說明取自屯田制本身廣為人知的史實背景。",
      },
      {
        name: "明光甲",
        nameEn: "Ming Guang Armor",
        effect: "騎兵單位近戰護甲 +4",
        note: "「明光甲（Ming Guang Armor，又稱明光鎧）」是中國南北朝至唐代流行的一種鎧甲樣式，特色是胸背處裝有打磨光亮的圓形金屬護片，兩片護甲有如鏡面，在陽光下能反射出耀眼光芒，「明光」之名即由此而來。維基百科目前並未針對這個科技命名另闢歷史考據段落，此處說明取自明光甲本身廣為人知的史實背景。",
      },
    ],
    civBonuses: [
      "每研發一項經濟升級，便獲得一名免費村民",
      "在城堡/帝王時代，黑光騎與鮮卑劫掠者 +20/30% 生命值",
      "牽引投石機和樓船花費 -25%",
    ],
    teamBonus: "騎兵對抗攻城武器攻擊 +2",
  },
  {
    icon: "🔥",
    nameZh: "吳國",
    nameEn: "Wu",
    civType: "步兵與海軍文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：三國",
    uniqueUnit: "火弓兵（Fire Archer）",
    uniqueTechs: "赤壁戰術（Red Cliffs Tactics）、臥虎（Sitting Tiger）",
    desc: "孫氏兄弟為復仇而戰，逐步建立起統治中國南方的勢力，獨有單位火弓兵擅長縱火攻擊敵方部隊與建築。",
    historicalBasis: [
      { nameZh: "東吳（孫氏政權）", nameEn: "Eastern Wu — Sun clan", period: "三國時期，229–280 年", note: "隨《The Three Kingdoms》加入，對應三國時期由孫氏家族建立的東吳政權。孫權是孫堅次子，史家公認三國時代吳國最傑出的君主，遊戲中亦以英雄騎射手單位登場，具備提升週遭軍事單位移動速度的被動技能「南疆戰術（Southland Tactics）」，以及範圍爆炸傷害的主動技能「爆裂箭矢（Exploding Bolt）」。文明專屬戰役《Sun Clan（孫氏）》第一關描寫孫堅，其後接續其子孫策與孫權的事蹟。吳國以強悍步兵與海軍見長，獨有單位「劍士（Jian Swordsman）」在受傷後會捨棄盾牌、換取更快更猛的攻勢。" },
    ],
    iconTrivia:
      "吳國的紋章描繪的是一面「雙弧盾」，上面繪有古體「吳」字；紋章以紅色為主色調，這也是《真・三國無雙》系列作品中吳國陣營的慣用代表色。",
    watermarkTrivia: "吳國的文明紋章取自東周戰國時期（Warring States period）的虎形帶鉤。帶鉤是古人繫束衣帶所用的裝飾性扣具，常見以猛獸造型雕琢，反映佩戴者的身分與尚武氣質。",
    castleReference:
      "吳國的城堡是以湖北赤壁市於1936年重建的赤壁城為參考原型，該地正是三國赤壁之戰的古戰場所在。",
    castlePrototypeNames: ["赤壁城"],
    uniqueUnitDetails: [
      { name: "火弓兵", nameEn: "Fire Archer", effect: "步弓兵", note: "火弓兵本身在維基上的歷史記載較為簡略，但其設計呼應吳國以火攻聞名的軍事傳統——根據維基記載的吳國歷史，孫權聯合劉備，以周瑜、諸葛亮為謀主，在赤壁一役以「火船」擊潰號稱兵力占優的曹操水軍，奠定三分天下的格局。遊戲中火弓兵的獨有科技「赤壁戰術」（Red Cliffs Tactics）強化其對建築的遠程攻擊，正是向這場以火攻聞名的經典戰役致敬；其對建築與船艦具備超長射程、對步兵單位則改採多發箭矢齊射的設計，也反映吳軍水戰與攻城戰術並重的特色。" },
      { name: "劍士", nameEn: "Jian Swordsman", effect: "步兵", note: "「劍士」之名源自「劍」（jiàn），中國傳統雙刃直劍的統稱。根據維基記載的吳國歷史，吳軍步兵以驍勇善戰聞名，其中「敢死隊」步兵甚至會在攻堅時卸下盔甲、徒身攀城衝擊魏軍陣地，魏軍起初訕笑，卻很快被其凶猛攻勢擊潰。遊戲中劍士的能力設計正呼應此一史實：當生命值低於一定門檻時會自動切換為「卸甲」形態，犧牲護甲換取更高攻速與攻擊力，重現吳軍敢死步兵捨甲搏命的戰鬥風格。" },
      { name: "孫堅", nameEn: "Sun Jian", effect: "英雄", note: "孫堅是三國孫吳政權的奠基者，自稱為兵法家孫武之後，早年憑藉鎮壓黃巾之亂與參與討伐董卓的關東聯軍而崛起，人稱「江東猛虎」。根據維基記載的吳國歷史，孫堅所部率先攻入已遭焚毀的舊都洛陽，並在一口枯井中尋獲傳國玉璽，此後歸鄉途中受袁術驅使出兵荊州攻打劉表，最終於三十七歲英年早逝。其子孫策、孫權相繼承其基業，最終由孫權建立吳國，與魏、蜀三分天下。遊戲中孫堅作為吳國英雄單位，其光環技能「江東戰術」可提升周遭軍事單位的移動速度，呼應其驍勇迅猛的統帥形象。" },
    ],
    uniqueTechDetails: [
      {
        name: "赤壁戰術",
        nameEn: "Red Cliffs Tactics",
        effect: "爆破船和火弓兵能對船隻和建築造成火焰傷害",
        note: "這項科技直接指涉三國時期著名的赤壁之戰（西元208年）：孫權（東吳）與劉備聯軍在長江上以火攻擊敗人數占優、船艦相連的曹操艦隊，奠定三國鼎立局勢。吳（Wu）文明正是以歷史上的東吳政權為原型，此科技聚焦爆破船與火弓兵對船隻、建築的燃燒傷害，呼應該戰役的火攻主題。",
      },
      {
        name: "虎蹲砲",
        nameEn: "Sitting Tiger",
        effect: "牽引投石機和樓船投石機發射額外的射彈",
        note: "根據維基資料，這項科技名稱典故是「虎蹲砲」（Hu Dun Pao），字面常被譯為「蹲踞的老虎」（Crouching/Sitting Tiger），是中國歷史上一種輕型火砲；不過遊戲中此科技實際效果是強化牽引投石機與樓船的拋石攻擊，與虎蹲砲原本作為火藥兵器的定位並不完全對應，屬於借名不借形的設計。",
      },
    ],
    civBonuses: [
      "軍事生產建築和碼頭提供 +55 食物",
      "步兵在封建/城堡/帝王時代中每分鐘恢復 10/15/30 生命值",
      "劍士和黑光騎在帝王時代時攻擊 +2",
      "航海技術、船塢免費",
    ],
    teamBonus: "房屋建造速度 +100%",
  },
  {
    icon: "💣",
    nameZh: "女真",
    nameEn: "Jurchens",
    civType: "騎兵與火藥文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：三國",
    uniqueUnit: "擲彈兵（Grenadier）",
    uniqueTechs: "堡壘強化（Fortified Bastions）、驚雷彈（Thunderclap Bombs）",
    desc: "以女真部族為原型的東亞文明，獨有單位擲彈兵能投擲爆炸性武器，對敵軍造成範圍傷害。",
    historicalBasis: [
      { nameZh: "金朝（女真金）", nameEn: "Jin dynasty (Jurchen Jin)", period: "1115–1234 年", note: "隨《The Three Kingdoms》前導更新（141935 版）與契丹同批加入，藉此補足漢文化圈的族群多樣性。女真人在首領完顏阿骨打（Wanyan Aguda）領導下於 1115 年崛起——原本臣服於契丹人的遼朝，卻反過來推翻遼朝，建立金朝。女真人以善於騎射、重裝騎兵與火藥兵器聞名，遊戲中對應獨有單位「鐵浮屠（Iron Pagoda，重裝騎兵）」與「擲彈兵（Grenadier，火藥遠程單位）」；在對宋朝的戰爭中，女真更是世界史上最早於兩軍對壘中大規模運用火藥武器（火藥彈、火槍、火箭）取勝的軍隊之一。" },
    ],
    iconTrivia:
      "決定版中女真的文明圖徽取材自金朝（Jin dynasty）的軍旗紋樣，該圖案可見於《瑞應圖》卷軸畫作之中，用以彰顯金朝統治的正統性與天命所歸。",
    watermarkTrivia: "決定版中女真的文明紋章以「鐵浮屠」的頭盔為藍本。鐵浮屠是金朝著名的重裝甲騎兵部隊，士卒與戰馬皆披覆厚重鐵甲，在宋金戰爭史料中以近乎不可摧毀的衝擊力聞名。",
    castleReference:
      "女真的城堡推測是以長城居庸關一帶附甕城的關隘城樓為參考原型，居庸關自古即為華北要衝的重要軍事關隘；城堡上另裝飾著與金朝女真相關的旗幟紋樣。",
    castlePrototypeNames: ["居庸關"],
    uniqueUnitDetails: [
      { name: "鐵浮屠", nameEn: "Iron Pagoda", effect: "騎兵", note: "「鐵浮屠」（又作鐵浮圖）是金朝女真軍隊中著名的重裝騎兵部隊，士兵與戰馬皆披覆厚重鐵甲、以密集隊形手持長刀或長槍作戰，因外觀酷似移動的鐵塔而得名。根據維基記載，這支部隊的機動性與防禦力曾令宋軍聞風喪膽，宋軍步兵因而發展出稱為「斬馬劍／斬馬刀」的專門兵器，試圖以砍斷戰馬前腿的方式對抗鐵浮屠的衝鋒。遊戲中鐵浮屠可定期格擋一次近戰攻擊的獨特能力，正呼應其歷史上厚重鐵甲近乎無堅不摧的形象。" },
      { name: "擲彈兵", nameEn: "Grenadier", effect: "火藥單位", note: "遊戲中擲彈兵投擲的鐵製爆炸彈，原型取材自女真人使用的「震天雷」（又稱鐵火砲），一種以生鐵鑄殼、內裝火藥的早期爆炸性武器。根據維基記載，西元1126年宋軍圍攻汴京（開封）時率先對女真軍使用火藥炸彈與火箭，女真人隨即發展出自己的火器加以反擊，此役被視為世界史上最早雙方同時運用火藥武器的戰役之一；其後女真人更研發出威力更強的震天雷，並於1232年開封保衛戰中用以抵禦蒙古大軍。遊戲中擲彈兵的獨有科技「霹靂彈」（Thunderclap Bombs）即取材自這段女真火器發展史。" },
    ],
    uniqueTechDetails: [
      {
        name: "強化堡壘",
        nameEn: "Fortified Bastions",
        effect: "防禦工事每分鐘恢復 500 點生命值",
        note: "「堡壘」(Bastion)是西式稜堡防禦工事中向外突出的稜角結構，用以讓守軍能以交叉火力涵蓋城牆各面、消除防禦死角，是歐洲築城史上的通用軍事建築詞彙。就維基現有資料，並未找到此科技名稱與女真歷史的專屬關聯記載，應理解為對「強化防禦工事」概念的泛稱式命名。",
      },
      {
        name: "霹靂彈",
        nameEn: "Thunderclap Bombs",
        effect: "火箭車、擲彈兵與樓船在被擊敗時會爆炸；投射物會產生額外爆炸",
        note: "維基將「霹靂彈」(Thunderclap Bombs)條目名稱直接連結至真實歷史武器「震天雷」(Thunder Crash Bomb)，這是金朝（女真人所建立的政權）末期對抗蒙古軍隊時使用的火藥爆炸武器，13 世紀開封之圍等戰事中留有相關記載，是早期火藥兵器發展史上的重要例證。",
      },
    ],
    civBonuses: [
      "狩獵動物與家畜的食物不會腐敗",
      "封建時代開始，騎乘單位與火矛兵的攻擊速度+25%",
      "城堡時代就能研發攻城工程師",
      "攻城與防禦工事的升級木材成本-75%，研究速度+100%",
      "單位受到的友軍誤傷傷害-50%",
    ],
    teamBonus: "火藥單位視野+2",
  },
  {
    icon: "🐪",
    nameZh: "契丹",
    nameEn: "Khitans",
    civType: "步兵與騎兵文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：三國",
    uniqueUnit: "遼刀兵（Liao Dao）／機動投石機（Mounted Trebuchet）",
    uniqueTechs: "札甲（Lamellar Armor）、斡魯朵騎兵（Ordo Cavalry）",
    desc: "以遼朝與西遼為原型，不需要耕種農地、改以牧場放牧取得食物，獨有單位遼刀兵能造成持續傷害，機動投石機則是能隨軍移動的攻城武器。",
    historicalBasis: [
      { nameZh: "遼朝與西遼（喀喇契丹）", nameEn: "Liao dynasty & Kara-Khitai (Western Liao)", period: "907–1218 年", note: "隨《The Three Kingdoms》前導更新加入，以遼朝與其西遷後建立的西遼（喀喇契丹）為核心原型，也旁及達斡爾族（契丹後裔之一）與党項人（Tanguts）的文化元素。遼朝由傑出軍事領袖 耶律阿保機（Abaoji Yelü）創建——他趁唐朝國力衰落之際南下擴張，將今日北京一帶納入版圖；遼朝滅亡後，一支皇族與追隨者西遷建立西遼，延續近一世紀（1120–1218 年）。遊戲主打步兵與騎兵，獨有單位「遼刀（Liao Dao）」是可於城堡建造的重步兵，獨有科技「札甲（Lamellar Armor）」可讓步兵與散兵反彈部分近戰傷害，呼應契丹人精湛的甲冑工藝。" },
    ],
    iconTrivia: "決定版中契丹的文明圖徽疑似取材自朱雀（Vermilion Bird）圖案。朱雀是中國傳統天文與神話中「四象」之一，代表南方與夏季，形象常與火焰及祥瑞相連。",
    watermarkTrivia: "決定版中契丹的文明紋章取自遼代龍冠（Liao dragon crown）。此類鎏金龍紋冠飾曾見於遼代貴族墓葬出土文物，融合契丹族與漢式服飾元素，象徵佩戴者的尊貴身分與皇室權威。",
    castleReference:
      "根據官方設定「Resembles the fortifications of the Xi Xia capital of Khara-Khoto」，契丹的城堡沿用自遊戲原先「西夏」文明的城堡樣式，外觀近似西夏都城黑水城（哈拉浩特，Khara-Khoto）的城防；後因西夏文明的多項元素（含此城堡與投石戰車）被整併進契丹，該文明才更名為契丹。",
    castlePrototypeNames: ["黑水城（哈拉浩特）"],
    castleRealBuildings: [
      { nameZh: "黑水城", nameEn: "Khara-Khoto", wikiTitle: "Khara-Khoto", wikiLang: "en" },
    ],
    uniqueUnitDetails: [
      { name: "遼刀兵", nameEn: "Liao Dao", effect: "步兵", note: "「遼刀兵」之名結合契丹人所建立的「遼」朝（907–1125年）與中國傳統刀類兵器「刀」（dao），根據維基記載，是遊戲中少數以「武器本身」而非使用者或坐騎命名的非攻城單位之一。遼朝由耶律阿保機所建，其軍隊以精銳的重裝「斡魯朵」騎兵聞名，配備長槍、弓、劍與骨朵等多種武器；遊戲中的遼刀兵則以步兵形態呈現，善用重刀近戰、造成流血持續傷害，象徵遼軍步戰時的兇悍戰力。" },
      { name: "機動投石機", nameEn: "Mounted Trebuchet", effect: "攻城騎兵", note: "「機動投石機」的原型並非契丹本族兵種，而是取材自西夏（党項）軍隊中稱為「潑喜軍」的特殊部隊——根據維基記載，潑喜軍讓士兵騎乘駱駝，背負小型投石機或長柄投石索進行遠程攻擊。這是遊戲中契丹文明所吸收的兩項党項族元素之一，另一項則是契丹獨有建築「城堡」的造型設計靈感。遊戲中機動投石機的拋射物落地後會留下持續燃燒的範圍造成傷害，呈現其作為機動火力支援單位的定位。" },
    ],
    uniqueTechDetails: [
      {
        name: "札甲",
        nameEn: "Lamellar Armor",
        effect: "步兵與矛兵將 25% 的近戰傷害反彈給攻擊者",
        note: "札甲（lamellar armor）是以許多小型甲片以繩線編綴、層疊縫合而成的護甲形式，自古至中世紀廣泛見於東亞、中亞及歐亞草原各民族（包括契丹人所建立的遼朝），是這些地區最普及的甲冑形制之一。",
      },
      {
        name: "斡魯朵騎兵",
        nameEn: "Ordo Cavalry",
        effect: "騎兵在戰鬥中會恢復生命值",
        note: "「Ordo」是遼朝（Liao dynasty）用來指稱其常備軍中一個團級單位的稱呼，該部隊編制包含重甲、中甲與無甲騎兵；英語中的「horde（部落、遊牧大軍）」一詞即與「Ordo」同源，語意也相近。",
      },
    ],
    civBonuses: [
      "牧場取代農田",
      "近戰攻擊力升級效果加倍",
      "矛兵、長槍兵與斥候騎兵系的訓練和升級速度+15%",
      "城堡時代就能研發重裝馬弓兵，且成本-50%",
    ],
    teamBonus: "步兵對遠程士兵的攻擊力+2",
  },
  {
    icon: "🪃",
    nameZh: "馬普切人",
    nameEn: "Mapuche",
    civType: "騎兵與反制單位文明",
    region: "南美洲",
    architecture: "南美建築",
    expansion: "世紀帝國II：末代酋長",
    uniqueUnit: "科納（Kona）／飛石騎兵（Bolas Rider）",
    uniqueTechs: "馬隆（Malon）、布塔馬普（Butalmapu）",
    desc: "以智利與阿根廷一帶的馬普切人為原型，獨有單位科納對負傷敵人能造成額外傷害，飛石騎兵的攻擊則會減緩敵方移動速度。",
    historicalBasis: [
      { nameZh: "馬普切諸部族（南安地斯／巴塔哥尼亞）", nameEn: "Mapuche peoples of the Southern Andes & Patagonia", period: "前哥倫布時期至殖民時代", note: "隨《The Last Chieftains》資料片加入，代表原生於南安地斯山脈與巴塔哥尼亞地區的原住民部族群，並非單一帝國，而是以「成功抵抗印加帝國與西班牙殖民雙重擴張」聞名的分散部族聯盟。遊戲設計上馬普切是全遊戲唯一沒有馬廄卻被歸類為騎兵文明的文明，也是唯一的美洲騎兵文明，呼應其部族在殖民時期迅速吸收馬匹、發展出獨特騎兵戰術的史實。" },
    ],
    iconTrivia:
      "馬普切的文明圖徽是一面圓盾，上面繪有馬普切手工藝品中常見、類似「查卡納」（安地斯十字）的對稱圖案，中央還有一顆阿勞科之星。",
    watermarkTrivia:
      "馬普切的文明紋章描繪的是庫爾特朗鼓（cultrún），這是馬普切文化中「馬齊」（machi）薩滿在儀式中使用的傳統半球形鼓。",
    castleReference:
      "馬普切的城堡是以印加古城薩克塞瓦曼（Sacsayhuamán）的城門為原型，這座遺跡也深深影響了南美建築風格組防禦城牆與大學建築的設計。",
    castlePrototypeNames: ["薩克塞瓦曼 Sacsayhuamán"],
    uniqueUnitDetails: [
      { name: "科納", nameEn: "Kona", effect: "騎兵", note: "科納（Kona）是馬普切人在西班牙殖民時期迅速吸收並轉化而成的騎兵戰士。根據官方歷史記載，馬普切人起初透過戰利品與偷竊取得西班牙人的馬匹，後來更發展出自行育馬的能力，並挑選族中驍勇的青年戰士訓練騎術，持長矛與木製或石製棍棒作戰；這些科納經常發動稱為「馬隆」（Malón）的奇襲，趁隙突襲西班牙人的營地與聚落，掠奪馬匹、牲畜、糧食與俘虜，是馬普切人能長期有效抵抗西班牙征服的關鍵戰術之一。遊戲中科納對已受傷單位造成遞增傷害的能力，呼應其奇襲戰術中追擊、痛擊敵軍弱點的特色。" },
      { name: "擲石繩騎兵", nameEn: "Bolas Rider", effect: "馬弓騎兵", note: "「擲石繩」（bolas）原本是南美洲原住民的狩獵工具，以繩索連接數個重物擲出，纏繞獵物雙腿使其無法動彈。根據官方歷史記載，馬普切人在習得騎術後，將這項傳統狩獵武器與騎兵戰術結合，讓輕裝騎兵得以快速接近敵軍後拋擲石繩纏鬥、伺機突襲；由於製作簡便、材料低廉，擲石繩騎兵得以大量配置。其快速機動與突襲能力令對手聞之色變，是馬普切人有效騷擾西班牙殖民勢力的重要戰力之一。" },
    ],
    uniqueTechDetails: [
      {
        name: "突襲",
        nameEn: "Malon",
        effect: "擲石繩騎兵、投石手與矛兵造成貫穿傷害",
        note: "「Malón」是源自馬普切語（Mapudungun）、後被西班牙語吸收的詞彙，指馬普切戰士對外發動的懲罰性突襲，目的可能是征服、掠奪或復仇。官方開發者訪談形容 malón 曾如烏雲般籠罩著馬普切人的西班牙敵人，是馬普切人對抗西班牙殖民擴張時代表性的戰術與歷史記憶。",
      },
      {
        name: "布塔爾馬普",
        nameEn: "Butalmapu",
        effect: "團隊城堡特殊單位與擲石繩騎兵成本 -15%",
        note: "布塔爾馬普（Butalmapu）是歷史上馬普切人面對外敵威脅時組成的區域性部落聯盟，不僅止於軍事同盟，更帶有神聖盟約的性質，將各地馬普切戰士凝聚在同一面旗幟之下。官方開發者訪談即以此描述這個詞背後所承載的部落團結與抵抗精神。",
      },
    ],
    civBonuses: [
      "漿果採集者繳回食物量 +25%",
      "聚落可訓練長槍兵系與矛兵",
      "步兵、投石手與矛兵在封建/城堡/帝王時代生命值 +5/10/15",
      "騎馬單位擊敗軍事單位時產生 +3 金幣",
      "在地圖上顯現敵方城堡",
    ],
    teamBonus: "長槍兵系與矛兵視野 +2",
  },
  {
    icon: "🛕",
    nameZh: "穆伊斯卡人",
    nameEn: "Muisca",
    civType: "弓兵與僧侶文明",
    region: "南美洲",
    architecture: "南美建築",
    expansion: "世紀帝國II：末代酋長",
    uniqueUnit: "圭查戰士（Guecha Warrior）／神殿守衛（Temple Guard）",
    uniqueTechs: "草藥學（Herbalism）、瓦拉卡斯（Huaracas）",
    desc: "以哥倫比亞一帶的穆伊斯卡人為原型，獨有單位圭查戰士陣亡時會治療周圍友軍，神殿守衛則越戰越勇，攻擊速度隨戰鬥時間提升。",
    historicalBasis: [
      { nameZh: "穆伊斯卡邦聯", nameEn: "Muisca Confederation", period: "約 16 世紀西班牙征服前", note: "隨《The Last Chieftains》加入，對應今日哥倫比亞北安地斯地區的穆伊斯卡邦聯——西班牙征服前，該地區最具規模的政治體系。文明戰役以半傳說人物帕坎奇克（Pacanchique）為主角，描寫穆伊斯卡各邦聯內鬥直至西班牙征服前夕的歷史。遊戲中偏重步射手與修道院（信仰）玩法， El Dorado（黃金國）傳說即源自穆伊斯卡人的黃金祭祀儀式。" },
    ],
    iconTrivia: "決定版中穆伊斯卡人的文明圖徽近似一件被歸為穆伊斯卡文化的陶製人頭像。此類陶器常以簡化風格刻劃人臉五官，反映該文明在陶塑工藝上的特色，常用於日常或祭祀場合。",
    watermarkTrivia:
      "穆伊斯卡的文明紋章描繪的是一件穆伊斯卡文化的黃金鳥形吊飾，呼應該文化以精湛金工聞名、並衍生出「黃金國」（El Dorado）傳說的歷史背景。",
    castleReference: "穆伊斯卡的城堡是以傳統穆伊斯卡人的博伊奧（bohío）茅屋為參考原型設計而成。",
    castlePrototypeNames: ["博伊奧 Bohío"],
    uniqueUnitDetails: [
      { name: "格查戰士", nameEn: "Guecha Warrior", effect: "矛兵", note: "格查戰士（Guecha Warrior）在穆伊斯卡社會中享有崇高的菁英地位——根據官方歷史記載，穆伊斯卡是以農耕與貿易為主的社會，格查戰士作為少數職業戰士備受尊崇，有權蓄留極短的髮型，並佩戴黃金、祖母綠與羽毛製成的飾品以彰顯身分，身著厚棉甲、持長盾，使用標槍、長矛或狼牙棒等武器。他們也深諳草藥知識與宗教儀式，甚至會在出征時攜帶祖先的木乃伊遺體上戰場，藉以鼓舞士氣或震懾敵人。遊戲中格查戰士是唯一於城堡訓練的矛兵系獨有單位，呼應其作為穆伊斯卡菁英戰士的特殊地位。" },
      { name: "神廟衛兵", nameEn: "Temple Guard", effect: "步兵", note: "神廟衛兵是穆伊斯卡社會中負責保衛聖地與神廟的守衛，地位不若格查戰士顯赫，屬於較為樸實的宗教護衛。根據官方歷史記載，他們使用形似長柄戰鎬或薄槌的武器，材質為「圖姆巴加」（tumbaga，一種金銅合金），平日身著棉布服飾，僅在祭典等場合佩戴獸皮、黃金與祖母綠等飾品。神廟衛兵所佩戴的面具設計取材自真實的穆伊斯卡文物，其菁英版本更配戴呼應穆伊斯卡著名黃金工藝的金面具，凸顯其守護宗教聖地的職責與穆伊斯卡文化中的黃金崇拜傳統。" },
    ],
    uniqueTechDetails: [
      {
        name: "草藥學",
        nameEn: "Herbalism",
        effect: "弓兵系與贊皮戰士移動速度 +15%",
        note: "「草藥學」（Herbalism）呼應穆伊斯卡人對安地斯山北部原生植物的草藥知識；官方文宣指出，穆伊斯卡人憑藉對當地植物的深入了解，得以從中獲取多種有益健康與體力的效用。由於維基百科在此僅引用官方文宣說明、缺乏更具體的歷史考據，此條目性質較為概略。",
      },
      {
        name: "烏拉卡斯",
        nameEn: "Huaracas",
        effect: "投石手射程 +1；訓練速度快 50%",
        note: "瓦拉卡（Huaraca）是安地斯地區常見的投石索，操作簡便卻能將石塊迅速甩擲至遠處，在當地歷史上始終是一種容易取得、卻威力不容小覷的投射武器。",
      },
    ],
    civBonuses: [
      "進階下一時代的金幣成本 -50%",
      "聚落成本 -33% 且能治療附近單位",
      "贊皮戰士與射箭場單位在封建/城堡/帝王時代近戰護甲 +1/2/3",
      "僧侶回復信仰速度 +50%",
      "免費研究商隊、公會制度",
    ],
    teamBonus: "天然黃金來源採集時間延長 15%",
  },
  {
    icon: "🏹",
    nameZh: "圖皮人",
    nameEn: "Tupi",
    civType: "弓兵與步兵文明",
    region: "南美洲",
    architecture: "南美建築",
    expansion: "世紀帝國II：末代酋長",
    uniqueUnit: "黑木弓兵（Blackwood Archer）／伊比拉佩馬戰士（Ibirapema Warrior）",
    uniqueTechs: "酋長制（Caciques）、箭毒（Curare）",
    desc: "以巴西一帶的圖皮人為原型，獨有單位黑木弓兵會成對訓練、效率極佳，伊比拉佩馬戰士則是強悍的重裝步兵。",
    historicalBasis: [
      { nameZh: "圖皮諸部族（亞馬遜與巴西大西洋沿岸）", nameEn: "Tupi peoples of the Amazon & Atlantic coast", period: "前哥倫布時期至殖民時代", note: "同樣隨《The Last Chieftains》加入，代表主要分布於亞馬遜雨林與巴西大西洋沿岸的圖皮語族部落群，屬廣泛的前哥倫布部族聚合而非單一政權。遊戲中主打步射手與步兵、鼓勵積極進攻的打法；圖皮城堡的美術設計取材自 16 世紀畫家德布里（Theodor de Bry）描繪典型圖皮村落的版畫，文明奇觀則以伊瓜蘇瀑布為藍本。" },
    ],
    iconTrivia: "決定版中圖皮人的文明圖徽近似瓜拉尼人（Guarani）傳統臉部彩繪的圖騰紋樣。此類彩繪多以天然染料繪製於臉部與身體，在圖皮－瓜拉尼語族文化中具有社會身分與儀式性意義。",
    watermarkTrivia:
      "圖皮的文明紋章描繪的是一對「伊比拉佩馬」（ibirapema）木棍，正是獨有單位伊比拉佩馬勇士所使用的武器。",
    castleReference:
      "圖皮的城堡推測是以德國畫家德布里筆下描繪16世紀圖皮人村落的版畫為參考原型。",
    uniqueUnitDetails: [
      { name: "黑檀木弓兵", nameEn: "Blackwood Archer", effect: "弓兵", note: "「黑檀木弓兵」（Blackwood Archer）得名自圖皮戰士慣用的黑檀木大弓。根據官方歷史記載，居住在巴西茂密雨林中的圖皮人以人數優勢與精湛箭術聞名，戰士身著色彩鮮豔的羽飾服裝，使用黑檀木製成的大型弓箭快速連射塗有毒液的箭矢；歐洲殖民者的記載也特別強調圖皮人作戰時的英勇，以及擅長近距離弓箭戰術。遊戲中黑檀木弓兵可一次成對訓練的設計，正呼應圖皮弓箭手仰賴集體作戰與人數優勢克敵的傳統戰法。" },
      { name: "伊比拉佩馬戰士", nameEn: "Ibirapema Warrior", effect: "步兵", note: "「伊比拉佩馬」(Ibirapema)一名源自圖皮人使用的一種以堅硬黑木或紅木製成、綴飾羽毛的重型棍棒。根據官方歷史文章記載，在箭矢難以施展的密林中，或必須近身肉搏時，圖皮前線戰士便會使用這種棍棒作戰，其份量與揮擊力道甚至被認為能一擊致命。這種棍棒同時也用於宗教儀式與獻祭場合，據維基記載，ibirapema在歷史上原是圖皮人用來擊殺戰俘、以進行後續儀式性食人行為的兇器，儀式本身也被視為能激勵戰士在戰場上更加兇猛。" },
    ],
    uniqueTechDetails: [
      {
        name: "卡西克斯",
        nameEn: "Caciques",
        effect: "贊皮戰士與投石手攻擊速度 +25%",
        note: "卡西克（Cacique）是源自泰諾人（Taíno）語言、經葡萄牙語轉譯而來的詞彙，泛指美洲原住民部落的酋長或首領，這類具有領袖魅力的酋長不僅鼓舞戰士士氣，也在戰場上指揮部隊的戰術行動。值得注意的是，圖皮人（Tupi）本身另有對應詞彙，如「morubixaba」、「muruxaua」或「tuxaua」等，「cacique」嚴格來說並非圖皮語固有用詞，而是外來（加勒比地區）借詞。",
      },
      {
        name: "箭毒",
        nameEn: "Curare",
        effect: "弓兵與防禦工事會造成中毒傷害",
        note: "箭毒（Curare）是中南美洲原住民長期用來塗抹武器與箭矢前端的植物性毒藥，依劑量與濃度不同，中毒者可能出現肌肉無力、局部麻痺甚至窒息死亡等症狀，是亞馬遜等地區部落狩獵與作戰時常見的傳統毒物。",
      },
    ],
    civBonuses: [
      "初始資源各 +25",
      "村民可駐軍於聚落",
      "陣亡單位退還 15% 成本",
      "射箭場與軍營升級食物成本 -50%",
    ],
    teamBonus: "箭塔與城堡提供 +10 人口空間",
  },
  {
    icon: "⛵",
    nameZh: "孟加拉人",
    nameEn: "Bengalis",
    civType: "大象與海軍文明",
    region: "南亞",
    architecture: "南亞建築",
    expansion: "世紀帝國II：印度王朝",
    uniqueUnit: "戰車（Ratha）",
    uniqueTechs: "帕克步兵（Paiks）、大乘佛教（Mahayana）",
    desc: "專注於海軍與戰象作戰，船隻能自動回復生命值、戰象承受的加成傷害也較低，獨有單位戰車能同時進行遠程與近戰攻擊。",
    historicalBasis: [
      {
        nameZh: "帕拉帝國",
        nameEn: "Pala Empire",
        period: "約 750–1161 年",
        note: "最重要的佛教王朝，全盛時期統治整個孟加拉與比哈爾地區。",
      },
      {
        nameZh: "賽納王朝",
        nameEn: "Sena dynasty",
        period: "約 1070–1230 年",
        note: "印度教政權，取代帕拉帝國成為孟加拉地區的統治者。",
      },
      {
        nameZh: "高達王國",
        nameEn: "Gauda Kingdom",
        period: "約 6–7 世紀",
        note: "已知最早的獨立本土政權，年代早於帕拉帝國與賽納王朝。",
      },
      {
        nameZh: "孟加拉蘇丹國",
        nameEn: "Bengal Sultanate",
        period: "1352–1576 年",
        note: "代表伊斯蘭化之後的政權，涵蓋文明較晚期（城堡／帝王時代）的歷史脈絡。",
      },
    ],
    iconTrivia: "孟加拉的文明圖徽是「孟加拉萬字紋」（Bengali Swastika）的一種變體，四臂末端捲曲成渦卷狀，而非常見的直角折線。這個符號源自梵語 svastika，意為吉祥安好，是印度教、佛教與耆那教共通的祥瑞圖案，與納粹的鉤十字並無關聯。",
    watermarkTrivia: "決定版中孟加拉人的文明紋章以大象為主題，大象是佛教的重要象徵之一；在遊戲設定的時間線中，孟加拉是印度最後一個以佛教為官方信仰的國家，佛教藝術也常以大象作為祥瑞意象。",
    castleReference:
      "孟加拉的專屬城堡並非單一古蹟，而是印度西孟加拉邦兩處磚造建築的組合：下層的拱形城門與圓形磚砌角柱取自毗濕奴普爾的舊堡門（Old Fort Gate, Bishnupur，17世紀），上層的穹頂與磚雕裝飾則取自高爾的洛坦清真寺（Lottan Masjid, Gaur，15至16世紀）。舊版「印度」文明的城堡（戈爾康達堡）在文明拆分後由達羅毗荼人沿用，孟加拉另有這款專屬設計。",
    castlePrototypeNames: [
      "毗濕奴普爾舊堡門 Old Fort Gate, Bishnupur",
      "洛坦清真寺 Lottan Masjid, Gaur",
    ],
    uniqueUnitDetails: [{ name: "戰車", nameEn: "Ratha", effect: "騎馬弓兵", note: "「戰車」(Ratha)一詞源自印度－伊朗語系，意指有輻條車輪的戰車或篷車。印度戰車自西元前300年左右便因騎兵與戰象興起而逐漸式微，但因深厚的宗教與文化意義而未被完全淘汰，仍與騎兵、戰象並用於戰場，直到8世紀穆斯林入侵印度的戰爭中才最後一次出現。遊戲中戰車可在騎乘弓箭與下馬持劍（印度劍Khanda）近戰間自由切換，據維基記載，這項設計其實是開發團隊早於《帝國時代II：帝王世紀》時期就曾構思過、原本打算用於日本武士或波斯獨有單位的構想，最終才落實於孟加拉人的戰車身上。" }],
    uniqueTechDetails: [
      {
        name: "派",
        nameEn: "Paiks",
        effect: "戰車與大象單位攻擊速度 +20%",
        note: "「派（Paiks）」指西元13至19世紀間，印度東部各邦讓平民以勞役形式服兵役、繳納「勞役稅」的一種制度，工作內容常包含軍事勤務與軍需生產（如製箭）。其確切字源不明，但可能源自泰語系（Tai-Kradai）語言，因為此制度最早見於由東方遷入阿薩姆地區的阿洪姆人（Ahom people）之間。",
      },
      {
        name: "大乘佛教",
        nameEn: "Mahayana",
        effect: "村民與僧侶佔用人口空間 -10%",
        note: "「大乘佛教（Mahayana，梵語महायान，字面意為「大車」或「大乘」）」是西元前1世紀左右起源於印度、涵蓋廣泛教義流派與修行方式的佛教傳統統稱。孟加拉地區的帕拉王朝（Pala dynasty，8至12世紀）是大乘佛教與密教流派的重要支持者，曾興建維克拉瑪希拉寺（Vikramashila）等重要寺院，使大乘佛教在當時的印度佛教中占主導地位。",
      },
    ],
    civBonuses: [
      "升級到下一個時代時，城鎮中心會產生 2 位村民",
      "騎兵對抗矛兵攻擊 +2",
      "大象單位受到的額外傷害 -25%，並提升該單位抵抗招降的能力",
      "僧侶近戰護甲 +3/遠程護甲 +3",
      "船艦每分鐘恢復 15 點生命值",
    ],
    teamBonus: "貿易單位除了生產黃金外，還可生產 +10% 食物",
  },
  {
    icon: "🗡️",
    nameZh: "達羅毗荼人",
    nameEn: "Dravidians",
    civType: "步兵與海軍文明",
    region: "南亞",
    architecture: "南亞建築",
    expansion: "世紀帝國II：印度王朝",
    uniqueUnit: "烏魯米劍士（Urumi Swordsman）",
    uniqueTechs: "醫療隊（Medical Corps）、烏茲鋼（Wootz Steel）",
    desc: "專注於步兵與海軍戰力，獨有單位烏魯米劍士能蓄力後造成大量傷害，另外也擁有能快速破壞建築的戰象。",
    historicalBasis: [
      { nameZh: "南印度諸王朝：朱羅、羅濕陀羅拘陀、潘地亞、毗奢耶那伽羅", nameEn: "Chola, Rashtrakuta, Pandya & Vijayanagara Empires", period: "9–17 世紀", note: "隨《Dynasties of India》從原「印度人」拆分獨立，代表南印度多個王朝與帝國，包括朱羅帝國（Chola Empire）、羅濕陀羅拘陀王朝、潘地亞王朝、毗奢耶那伽羅帝國（Vijayanagara Empire），以及斯里蘭卡諸王國。文明戰役《Rajendra》即以朱羅帝國君主羅仁陀羅一世（Rajendra Chola） 在南印度險惡政局中周旋、擴張的事蹟為主軸。獨有單位「烏魯米劍士（Urumi Swordsman）」是可蓄力範圍攻擊的步兵，「提里薩代（Thirisadai）」則是多重投射攻擊的強力戰船，呼應朱羅帝國以強大海軍著稱的歷史（帝國艦隊曾遠征三佛齊）。" },
    ],
    iconTrivia:
      "達羅毗荼的文明圖徽很可能取材自泰米爾傳統防禦武器「馬杜武」（maduvu），但省略了原本的獸角造型；獨有單位烏魯米劍士的盾牌造型也與這個文明圖徽相似。",
    watermarkTrivia:
      "達羅毗荼的文明紋章描繪的是「舞王」那羅陀羅闍（Nataraja），也就是印度教濕婆神化身為宇宙舞者的形象；這個圖像意象最早見於12世紀朱羅王朝時期的古典文獻記載。",
    castleReference:
      "達羅毗荼的城堡是以海德拉巴的戈爾康達堡（Golconda Fort）為主要參考原型，並融入卡納塔卡地區若干堡壘的元素，外觀另近似拉賈斯坦的昆巴爾加爾堡（Kumbhalgarh Fort）；此城堡（連同奇觀與漁業加成）是從拆分前的舊版「印度」文明直接繼承而來。",
    castlePrototypeNames: ["戈爾康達堡 Golconda Fort", "昆巴爾加爾堡 Kumbhalgarh Fort"],
    uniqueUnitDetails: [
      { name: "鞭劍兵", nameEn: "Urumi Swordsman", effect: "步兵", note: "「鞭劍」(Urumi)是一種寬約一吋、長可達五呎、可如腰帶般盤繞纏於腰間攜帶的軟鋼劍，發源於今日印度喀拉拉邦，並流傳至鄰近的斯里蘭卡與印度其他地區；作戰時可迅速解下揮舞，尤其適合以一敵多。鞭劍兵的造型取材自卡拉里帕亞特（Kalaripayattu）——一種同樣源自喀拉拉邦的印度傳統武術——的練習者，他們正是最早使用鞭劍的一群人；由於這種軟劍極難駕馭控制，鞭劍向來是該武術體系中最後才會傳授的兵器。" },
      { name: "樓船", nameEn: "Thirisadai", effect: "戰艦", note: "「Thirisadai」（字面意義為「三辮」）之名其實源自一則英文維基百科條目以訛傳訛的內容：該條目曾聲稱這是注輦（Chola）王朝海軍最重型戰艦的名稱，但後來被網友發現其引用來源根本未曾提及此詞，相關內容其後已被維基百科判定為長年未被察覺的偽造內容而遭刪除。開發團隊「被遺忘帝國」的敘事總監薩姆·萊文（Sam Levin）事後受訪坦承，此名稱其實出自嘗試「在歷史細節上耍點小聰明」，原以為典出某部古代軍事文獻，但目前找到最相近的候選文獻（梵語典籍《利益如意樹》Yuktikalpataru）同樣未曾記載這個名稱，且該文獻記載的造船地區實際上更對應瞿折羅人而非達羅毗荼人。這使得樓船成為《世紀帝國II》中少見「連命名依據都遭後世歷史考據推翻」的獨有單位案例。" },
    ],
    uniqueTechDetails: [
      {
        name: "醫療隊",
        nameEn: "Medical Corps",
        effect: "大象單位每分鐘恢復 30 點生命值",
        note: "根據維基資料，這項科技的命名取材自維基百科「朱羅王朝軍事」（Chola military）條目中一段已被撤下的內容，該內容宣稱朱羅軍隊每個將領（Thalapati）麾下編制有稱為「Marathuvarani」、約200至300名醫官組成並配備馬車與醫療物資的醫療隊；該說法缺乏史料佐證，被懷疑與同樣造假的「朱羅海軍」條目類似，已於2022年6月經調查後從維基百科移除。",
      },
      {
        name: "烏茲鋼",
        nameEn: "Wootz Steel",
        effect: "步兵和騎兵的攻擊能無視裝甲",
        note: "烏茲鋼（Wootz Steel，又稱「賽里斯鋼」）是真實存在的坩堝鋼材，具有高碳含量與獨特花紋，約在西元前1千紀中期由印度率先發展並外銷各地；經由阿拉伯海貿易傳入阿拉伯世界，再輾轉傳至大馬士革，催生出著名的「大馬士革鋼」兵器工藝，12世紀阿拉伯旅行家伊德里西（Edrisi）更盛讚印度鋼是世上最好的鋼材。",
      },
    ],
    civBonuses: [
      "漁民和漁船攜帶量 +15",
      "進入下一個時代時獲得 +200 木材",
      "矛兵和象弓箭手攻擊速度 +25%",
      "軍營科技費用 -50%",
      "攻城武器木材費用 -33%",
    ],
    teamBonus: "碼頭提供的人口空間 +5",
  },
  {
    icon: "🐫",
    nameZh: "瞿折羅人",
    nameEn: "Gurjaras",
    civType: "騎兵與駱駝文明",
    region: "南亞",
    architecture: "南亞建築",
    expansion: "世紀帝國II：印度王朝",
    uniqueUnit: "施里瓦姆沙騎兵（Shrivamsha Rider）",
    uniqueTechs: "剎帝利（Kshatriyas）、邊境守衛（Frontier Guards）",
    desc: "專注於騎兵與駱駝部隊，騎乘單位能造成大量額外傷害，獨有單位施里瓦姆沙騎兵能夠閃避敵方攻擊。",
    historicalBasis: [
      { nameZh: "瞿折羅—普拉蒂哈拉王朝", nameEn: "Gurjara-Pratihara dynasty", period: "8–11 世紀", note: "隨《Dynasties of India》從原「印度人」拆分獨立，代表印度北部與西部古吉拉德什地區的瞿折羅民族，主要以稱霸北印度與西印度大片區域的瞿折羅—普拉蒂哈拉王朝（8–11 世紀）為核心原型，也涵蓋查哈馬納王朝（Chahamanas）與中世紀拉傑普特諸邦。介面圖像取材自瞿折羅—普拉蒂哈拉王朝（建都卡瑙季）9 至 10 世紀初的濕婆與帕爾瓦蒂神像雕塑。遊戲主打輕騎兵與駱駝，獨有單位「什里凡薩騎兵（Shrivamsha Rider）」能閃避攻擊，「查克拉姆投擲兵（Chakram Thrower）」擲出金屬圓盤攻擊，開局即附贈一隻駱駝偵察兵與兩叢莓果林，是遊戲中機制最複雜的文明之一。" },
    ],
    iconTrivia:
      "瞿折羅的文明圖徽是一面印度盾牌，中央繪有印度教法輪圖案；發售前的版本原本畫的是天城文的「唵」字，這兩個符號在《印度王朝》資料片推出前，都曾是印度斯坦文明圖徽的一部分。這面印度盾牌同樣出現在獨有單位施里瓦姆沙騎兵的裝備上。",
    watermarkTrivia:
      "瞿折羅的文明紋章取材自一尊西元9世紀末至10世紀初、瞿折羅－普臘蒂哈拉王朝（Gurjara-Pratihara）時期於坎瑙傑（Kannauj）雕成的濕婆與帕爾瓦蒂（雪山神女）神像，這尊雕像現收藏於美國密蘇里州堪薩斯市的納爾遜－阿特金斯藝術博物館（Nelson-Atkins Museum of Art）。",
    castleReference:
      "瞿折羅人的城堡是以印度中央邦瓜廖爾市的瓜廖爾堡（Gwalior Fort）為原型，最早可追溯至西元6世紀，歷經匈納人、瞿折羅－普拉蒂哈拉王朝等多個王朝統治，素有「印度直布羅陀」之稱，是印度中北部最具代表性的山頂要塞之一。",
    castlePrototypeNames: ["瓜廖爾堡 Gwalior Fort"],
    castleRealBuildings: [
      {
        nameZh: "瓜廖爾堡",
        nameEn: "Gwalior Fort",
        wikiTitle: "Gwalior Fort",
        wikiLang: "en",
      },
    ],
    uniqueUnitDetails: [
      { name: "輪刃投擲兵", nameEn: "Chakram Thrower", effect: "步兵", note: "「查克拉姆」(Chakram)是源自印度次大陸的投擲武器，呈環狀、外緣磨利，直徑約12至30公分。16世紀初造訪印度的葡萄牙紀行作家杜阿爾特·巴博薩（Duarte Barbosa）曾描述德里蘇丹國的戰士會在左臂上配戴七、八枚這種鋼環，作戰時取一枚套於右手手指快速旋轉後擲出，命中敵人手臂、腿部或頸部即可將其割裂，是相當熟練且致命的戰鬥技巧。遊戲中輪刃投擲兵能造成貫穿一整列敵人的傷害，正呼應了查克拉姆這種可連續投擲、以量取勝的實戰用法。" },
      { name: "施里瓦姆沙騎兵", nameEn: "Shrivamsha Rider", effect: "騎兵", note: "據維基記載，「施里瓦姆沙」(Shrivamsha)是一種特殊良種馬，由瞿折羅酋長獻給瞿折羅－普拉蒂哈拉（Gurjara-Pratihara）王朝的君主米希拉·波阇（Mihira Bhoja），據稱能輕易橫越茫茫沙海。米希拉·波阇在位期間將普拉蒂哈拉王朝的疆域擴展至整個古吉拉特地區以外，多項史料都特別提及他麾下一支以速度、耐力與靈活著稱的施里瓦姆沙騎兵部隊，這正是遊戲中施里瓦姆沙騎兵兵種命名，以及其高速移動、閃避傷害等設定的歷史依據。" },
      { name: "駱駝斥候", nameEn: "Camel Scout", effect: "騎兵", note: "駱駝斥候是瞿折羅人獨有的偵察兵種，也是全遊戲中唯一兼具「偵察兵」與「獨有單位」身份的兵種，由馬廄生產，進入城堡時代後會自動升級為駱駝騎兵，不需額外花費資源或時間。相較於一般文明以馬匹擔任開局偵察角色，瞿折羅人改用駱駝執行偵察任務，呼應了瞿折羅人發跡於古吉拉特、拉賈斯坦等印度西北乾燥沙漠地帶——正是傳統上盛產駱駝、仰賴駱駝機動的地區。目前維基上對此兵種並未記載專屬的歷史考據段落，主要僅有遊戲機制方面的說明，這裡的背景描述屬於較間接的地理推論。" },
    ],
    uniqueTechDetails: [
      {
        name: "剎帝利",
        nameEn: "Kshatriyas",
        effect: "軍事單位 -25% 食物成本",
        note: "「剎帝利」(Kshatriyas，梵語 kṣatra，意為「統治、權威」)是印度教社會四種姓（varna）之一，傳統上與武士貴族及軍事、統治階層相關聯。拉傑普特人（Rajputs）約自中世紀早期起在印度西北部以剎帝利身分自居，並透過軍事力量成為當地統治菁英；後來英屬印度政府沿用此一區分，將部分族群列為「尚武民族」（martial races），優先徵募進入殖民地軍隊。",
      },
      {
        name: "邊境防衛",
        nameEn: "Frontier Guards",
        effect: "駱駝騎兵與象弓兵近戰防禦 +4",
        note: "在伊斯蘭勢力征服印度次大陸之前，印度北部與西部大半由拉傑普特（Rajput）諸王朝統治，這些尚武的印度教家族長期與阿拉伯人、突厥人等擴張中的穆斯林政權交鋒。其中屢次擊退阿拉伯入侵、交鋒次數最多的拉傑普特政權，正是「瞿折羅人」(Gurjaras)之名所本的瞿折羅—普拉蒂哈拉王朝（Gurjara-Pratihara dynasty），尤以那伽跋吒一世（Nagabhata I）在位期間戰績最為顯著，可謂印度西北邊疆的守衛者。",
      },
    ],
    civBonuses: [
      "開場擁有 2 叢採集灌木叢",
      "可將牲畜駐紮在磨坊中，被動生產食物",
      "騎馬單位在封建/城堡/帝王時代的加成傷害 +20/30/40%",
      "碼頭駐紮容量 +5",
    ],
    teamBonus: "駱駝與大象單位訓練速度 +25%",
  },
  {
    icon: "🏛️",
    nameZh: "雅典人",
    nameEn: "Athenians",
    isChronicles: true,
    civType: "步兵與海軍文明",
    region: "古希臘",
    architecture: "地中海建築",
    expansion: "世紀帝國II：編年史－希臘之戰",
    uniqueUnit: "將軍（Strategos）",
    uniqueTechs: "古典二選一：塔克夏克斯制（Taxiarchs）／三列槳船指揮術（Trierarchies）；帝國二選一：提洛同盟（Delian League）／戰爭稅（Eisphora）",
    desc: "《編年史：希臘之戰》登場的古典時代文明，獨有單位將軍能為週遭步兵與騎兵提供攻擊加成光環。",
    historicalBasis: [
      { nameZh: "雅典城邦", nameEn: "City-state of Athens", period: "古典希臘時期", note: "隨《Chronicles: Battle for Greece》加入，對應古典希臘時期的雅典城邦。遊戲主打步兵與海軍，可在城鎮中心切換「經濟／海軍／軍事」三種政策風格；獨有單位「將軍（Strategos）」能為週遭單位提供攻擊加成。文明圖徽與象徵是雅典娜的貓頭鷹（Owl of Athena）——古典雅典最具代表性的城邦符號，常見於雅典銀幣（Tetradrachm）之上。" },
    ],
    iconTrivia:
      "雅典的圖徽／紋章是「雅典娜的貓頭鷹」。雅典之名正是源自女神雅典娜，貓頭鷹作為她的象徵，也被雅典人採用來表示對女神的敬奉。",
    watermarkTrivia:
      "雅典人的文明紋章與圖徽共用同一個雅典娜貓頭鷹圖案；這隻貓頭鷹的形象在古典時期也大量鑄刻於雅典鑄造的四德拉克馬銀幣上，隨貿易流通地中海各地，成為雅典國力與信譽的代表符號。",
    castleReference:
      "雅典人的專屬堡壘是以雅典衛城聖域為原型，牆內並置入一尊縮小版的「前衛雅典娜」青銅巨像——原像由雕刻家菲迪亞斯打造，約於西元前456年立於衛城山門與帕德嫩神殿之間，是雅典最著名的地標之一。堡壘中央的建築則採用羅馬式中庭天井（compluvium）的形制；自update 158041起雅典人擁有專屬的堡壘模型，在此之前與斯巴達人共用同一款。",
    castlePrototypeNames: ["雅典衛城堡壘 Acropolis Fort"],
    uniqueUnitDetails: [{ name: "將軍", nameEn: "Strategos", effect: "步兵", note: "「將軍」(Strategos，希臘文στρατηγός)意為「軍隊的領導者」，在古希臘城邦中是經選舉產生、統率軍隊出征的高階將領職位，雅典每年會選出十名將軍分掌軍政大權，英文中「strategy」（戰略）一詞正是源自於此。維基目前對這個《編年史》系列獨有單位並未記載更詳細的歷史考據內容，僅有名稱字源與遊戲機制方面的說明，資料相對簡略。" }],
    uniqueTechDetails: [
      {
        name: "步兵旅指揮官",
        nameEn: "Taxiarchs",
        effect: "將軍為附近的近戰單位提供額外 +1 攻擊，且其光環擴大 33%",
        note: "「Taxiarch」是古希臘軍隊中「旅長」一類指揮官的稱謂，在雅典等城邦的重裝步兵（hoplite）部隊編制中負責統率一個「taxis」（部／團級單位），是介於將軍與較低階軍官之間的中高階指揮職務。",
      },
      {
        name: "三列槳戰船",
        nameEn: "Trierarchies",
        effect: "槳帆船的充能攻擊造成額外範圍傷害，且充能更快",
        note: "「Trierarchy」源自古雅典的「三列槳戰船指揮官（trierarch）」制度：雅典富裕公民依「liturgy（公益捐獻）」制度輪流出資裝備、指揮一艘三列槳戰船（trireme），是雅典海軍得以維持強大戰力、稱霸愛琴海的重要財政與軍事制度之一。",
      },
      {
        name: "艾芙弗拉",
        nameEn: "Eisphora",
        effect: "50% 的重裝步兵黃金成本由額外食物成本取代",
        note: "「Eisphora」是古雅典在戰爭等危急時期針對富裕公民徵收的一種財產稅，屬於臨時性的戰爭特別稅，用以籌措龐大的軍費開支。",
      },
      {
        name: "提洛同盟",
        nameEn: "Delian League",
        effect: "港口與船塢使附近的戰船攻擊速度快 15%",
        note: "提洛同盟（Delian League）是以雅典為首、由愛琴海周邊多個希臘城邦組成的軍事同盟，成立初衷是聯合抵禦阿契美尼德（Achaemenid）波斯帝國的擴張；其後雅典逐漸將同盟轉化為自身的海上霸權工具，並與以斯巴達為首的伯羅奔尼撒同盟（Peloponnesian League）爆發伯羅奔尼撒戰爭。",
      },
    ],
    civBonuses: [
      "可在城鎮中心變更經濟、海軍與軍事等政策風格",
      "變更政策會逐漸變得更昂貴，最高可達 50 黃金",
      "伐木工會緩慢產生食物",
      "希臘步兵移動速度快 15%",
    ],
    teamBonus: "船塢科技研發速度快 50%",
  },
  {
    icon: "🛡️",
    nameZh: "斯巴達人",
    nameEn: "Spartans",
    isChronicles: true,
    civType: "步兵文明",
    region: "古希臘",
    architecture: "地中海建築",
    expansion: "世紀帝國II：編年史－希臘之戰",
    uniqueUnit: "波勒馬克（Polemarch）／希佩烏斯（Hippeus）",
    uniqueTechs: "古典二選一：希洛徵兵制（Helot Levies）／希臘短劍術（Xyphos）；帝國二選一：阿哥革（Agoge）／伯羅奔尼撒同盟（Peloponnesian League）",
    desc: "《編年史：希臘之戰》登場的古典時代文明，獨有單位波勒馬克在市政廳時代就能於城鎮中心訓練，玩法與傳統獨有單位截然不同。",
    historicalBasis: [
      { nameZh: "斯巴達城邦（拉刻代蒙）", nameEn: "City-state of Sparta (Lacedaemon)", period: "古典希臘時期", note: "同樣隨《Chronicles: Battle for Greece》加入，對應古典希臘時期的斯巴達（拉刻代蒙）城邦，是遊戲中純粹的步兵文明——設計理念類似哥德人：步兵有大量加成，但非步兵部隊普遍偏弱、防禦薄弱，且完全沒有石牆。獨有單位「波勒馬克（Polemarch）」是強力重步兵，可免費在特定時代誕生、提升週遭軍事單位攻速，且免疫策反、能緩慢回血，直接呼應斯巴達重裝步兵方陣（Hoplite）的傳奇戰力。" },
    ],
    iconTrivia:
      "斯巴達的圖徽／紋章是一面繪有希臘字母「Λ」（Lambda）的希臘式圓盾，許多真實的斯巴達盾牌上都有這個記號，代表著這座城邦的古希臘名稱「拉刻代蒙」。",
    watermarkTrivia:
      "斯巴達人的文明紋章同樣以繪有「Λ」字母的阿斯庇斯圓盾為主題；阿斯庇斯是希臘重裝步兵方陣（Phalanx）戰術的核心裝備，士兵手持圓盾緊密排列、彼此掩護，正是斯巴達軍隊聞名於世的作戰方式。",
    castleReference:
      "斯巴達的堡壘並非取材自真實古蹟，其懸挑角樓與整體配置鬆散參考自開源即時戰略遊戲《0 A.D.》中的馬其頓要塞模型。編年史系列文明的城堡在遊戲中另稱為「堡壘」（Fort）。",
    uniqueUnitDetails: [
      { name: "波勒馬克", nameEn: "Polemarch", effect: "重步兵", note: "「波勒馬克」(Polemarch，希臘文πολέμαρχος)是古希臘用來稱呼戰時被任命統領軍隊的高階將領、意近「戰爭領袖」的頭銜。遊戲中波勒馬克的可存活數量上限為兩名，維基推測這呼應了古代斯巴達由兩位國王共治的獨特雙王制度；其護具造型包括科林斯式頭盔、肌肉胸甲，盾牌上繪有牛頭紋樣（斯巴達常見的盾徽圖案之一），並配備多利安長矛。在遊戲檔案內部，這個單位甚至被以「Spartan King」與希臘文「Basileus」（國王之意）稱呼，暗示其設計上其實對應斯巴達國王本人。" },
      { name: "希佩烏斯", nameEn: "Hippeus", effect: "步兵", note: "「希佩烏斯」(Hippeus，希臘文ἱππεύς)是古希臘對擁有戰馬的戰士的稱呼；但在斯巴達，「希佩伊斯」(hippeis)特指由三百名斯巴達青年組成的精銳榮譽衛隊，負責擔任斯巴達國王的親衛重步兵，而非真正意義上的騎兵部隊。遊戲中希佩烏斯的裝備包括科林斯式頭盔、肌肉胸甲、羅馬式腰帶，以及繪有希臘字母λ（lambda，代表拉刻代蒙／斯巴達）的盾牌與多利安長矛，不過維基也指出，盾牌上這個廣為流傳的λ字母紋樣，其歷史真實性其實仍有爭議。" },
    ],
  },
  {
    icon: "🏺",
    nameZh: "馬其頓人",
    nameEn: "Macedonians",
    isChronicles: true,
    civType: "步兵與騎兵文明",
    region: "古希臘",
    architecture: "地中海建築",
    expansion: "世紀帝國II：羅馬再起",
    uniqueUnit: "無獨有單位（羅馬再起機制）",
    uniqueTechs: "古典二選一：世界盡頭（Ends of the World）／老兵千夫長制（Veteran Chiliarchs）；帝國二選一：步兵夥友制（Pezhetairoi）／薩里沙騎兵衝鋒（Sarissophoroi）",
    desc: "《羅馬再起》資料片重現的古典時代文明，與該資料片其他文明一樣沒有傳統的獨有單位或科技，改以文明加成塑造特色玩法。",
    historicalBasis: [
      { nameZh: "馬其頓王國（亞歷山大大帝時期）", nameEn: "Kingdom of Macedon", period: "西元前 4 世紀", note: "隨《Chronicles: Alexander the Great》加入，對應古希臘北方的馬其頓王國，即亞歷山大大帝 東征前後的鼎盛時期。遊戲中步兵升級的護甲科技也惠及騎兵，呼應馬其頓「方陣步兵＋夥友騎兵」協同作戰的經典戰術體系；獨有單位「方陣兵（Phalangite）」具備額外射程但有最短射程限制，「夥友騎兵（Companion Cavalry）」則對獨有單位有加成傷害，直接對應亞歷山大麾下的精銳近衛騎兵。與色雷斯人同為最早取得帕提亞戰術與騎射手的兩個文明之一。" },
    ],
    iconTrivia:
      "馬其頓的文明圖徽描繪的是「維爾吉納太陽」，這個符號可能是亞歷山大大帝所屬阿吉德王朝的象徵，其父腓力二世的陵墓中也曾發現這個圖案；《羅馬歸來》資料片中對應的馬其頓文明也採用了同樣的圖徽。",
    watermarkTrivia:
      "馬其頓的文明紋章描繪的是蛇髮女妖梅杜莎，這是古希臘藝術中常見的圖案，亞歷山大大帝所屬的馬其頓王朝尤其偏愛此形象，曾將其刻繪於胸甲之上作為裝飾。",
    castleReference:
      "馬其頓人的堡壘是以希馬魯塔樓（Chimarru Tower）為原型，屬希臘化時期常見的獨立式塔樓建築。編年史系列文明的城堡在遊戲中另稱為「堡壘」（Fort）。",
    castlePrototypeNames: ["希馬魯塔樓 Chimarru Tower"],
  },
  {
    icon: "⚔️",
    nameZh: "色雷斯人",
    nameEn: "Thracians",
    isChronicles: true,
    civType: "步兵文明",
    region: "巴爾幹",
    architecture: "地中海建築",
    expansion: "世紀帝國II：編年史－亞歷山大大帝",
    uniqueUnit: "隆法亞戰士（Rhomphaia Warriors）",
    uniqueTechs: "古典二選一：奧多曼提亞掠奪者（Odomantian Raiders）／迪伊掠奪者（Dii Plunderers）；帝國二選一：貝西冶金術（Bessian Metalworking）／輕盾兵制（Peltasts）",
    desc: "《編年史：亞歷山大大帝》登場的色雷斯文明，作戰速度快、能直接從戰鬥中獲取金幣，獨有單位隆法亞戰士出手快、傷害高。",
    historicalBasis: [
      { nameZh: "古代色雷斯諸部族", nameEn: "Ancient Thracian tribes", period: "古典時期，約西元前 4 世紀", note: "隨《Chronicles: Alexander the Great》加入，代表古希臘以北、巴爾幹半島東南部的古代色雷斯部族群，文化上融合多支古代印歐民族的元素——建築風格帶有希臘化色彩，遊戲語音則參考弗里吉亞語（Phrygian，已滅絕的古代語言）的學術構擬成果、由專門的語言學者協助重建。與馬其頓人同為遊戲中最早取得「帕提亞戰術（Parthian Tactics）」與騎射手（但無法升級為重騎射手）的兩個文明之一。" },
    ],
    iconTrivia:
      "色雷斯的文明圖徽是一面「佩爾特」盾牌，這也是目前《編年史》系列中唯一一個圖徽不是圓形的文明。",
    castleReference:
      "色雷斯人的專屬堡壘參考了學術論文對奧德里賽王國都城塞夫托波利斯（今已沒入保加利亞科普林卡水庫）城防工事的復原考證，並融入斯韋什塔里王陵入口的浮雕圖案，牆面上的佩爾特盾造型更呼應色雷斯獨有兵種「隆菲亞戰士」的盾牌。",
    castlePrototypeNames: ["塞夫托波利斯堡壘 Seuthopolis Fort"],
  },
  {
    icon: "🐎",
    nameZh: "阿契美尼德人",
    nameEn: "Achaemenids",
    isChronicles: true,
    civType: "弓兵與騎兵文明",
    region: "中東",
    architecture: "中東建築",
    expansion: "世紀帝國II：編年史－亞歷山大大帝",
    uniqueUnit: "不死軍團（Immortal）",
    uniqueTechs: "古典二選一：蘆葦箭（Reed Arrows）／持盾衛隊（Sparabaras）；帝國二選一：鐮刀戰車（Scythed Chariots）／薩加里斯戰斧（Sagaris）",
    desc: "《編年史：亞歷山大大帝》登場的古波斯帝國文明，獨有單位不死軍團能在近戰步兵與遠程弓兵兩種攻擊模式間切換。",
    historicalBasis: [
      { nameZh: "阿契美尼德波斯帝國", nameEn: "Achaemenid Persian Empire", period: "西元前 6–4 世紀", note: "隨《Chronicles: Battle for Greece》加入，對應以今日伊朗與美索不達米亞為核心的阿契美尼德波斯帝國。帝國於西元前 6 世紀中葉由居魯士大帝（Cyrus）崛起奠基——他反叛米底人並征服巴比倫帝國與富庶的呂底亞王國。阿契美尼德帝國將領土劃分為「總督省（satrapies）」分區治理，並修築貫穿全境的「御道（Royal Road）」。遊戲中的獨有單位「不死軍（Immortal）」與「斯帕拉巴拉（Sparabara）」都直接取材自波斯宮廷精銳步兵與盾牌長矛兵的歷史形象，是《決定版》中歷來最古老的可玩文明之一，也是後續《The Age of Kings》波斯人的前身。" },
    ],
    iconTrivia:
      "阿契美尼德的圖徽／紋章是波斯版的獅身人面像（或稱拉瑪蘇），這類壁畫與雕塑常見於阿契美尼德藝術與建築之中，尤以帝國的儀式性首都波斯波利斯最具代表性。",
    watermarkTrivia:
      "阿契美尼德的文明紋章同樣是瑣羅亞斯德教（祆教）的重要象徵「法拉瓦哈」（Faravahar）——與決定版主線波斯文明的文明紋章相同。瑣羅亞斯德教是古伊朗宗教，約興起於西元前15世紀，直到西元7世紀阿拉伯征服波斯後才逐漸式微。",
    castleReference:
      "阿契美尼德的堡壘是波斯波利斯（Persepolis）多座建築的合成，而非特定單棟。四塔輪廓近似萬國門（Gate of All Nations）的重建想像圖，入口採阿契美尼德建築常見的折軸式動線，門面浮雕則取自大流士覲見廳（Apadana）東階梯的波斯與米底衛兵，以及其上的法拉瓦哈（Faravahar）神徽。",
    castlePrototypeNames: ["波斯波利斯 Persepolis"],
    uniqueUnitDetails: [{ name: "不死軍團", nameEn: "Immortal", effect: "步兵/弓兵", note: "「不死軍團」(Immortal)一名源自古希臘史學家希羅多德對阿契美尼德波斯精銳重步兵部隊的稱呼：該部隊員額始終維持在一萬人整，一旦有士兵陣亡或退役便立即補齊員額，藉此對外營造出部隊「永遠滿編、彷彿不會消亡」的假象，因而得名。遊戲中不死軍團可在近戰與遠程攻擊模式間自由切換，象徵這支傳說中的波斯禁衛軍兼具矛兵刺殺與弓箭手遠程壓制的多重戰鬥能力。" }],
    uniqueTechDetails: [
      {
        name: "波斯持盾步兵",
        nameEn: "Sparabaras",
        effect: "不死軍團和長槍兵為附近單位提供 +2/+1 護甲",
        note: "「Sparabara」（斯帕拉巴拉）源自古波斯語，字面意為「持盾者」，指阿契美尼德波斯軍隊中以密集陣形（類似希臘方陣）作戰的第一線步兵：士兵手持大型柳條盾牌「斯帕拉」（spara）掩護身後的弓箭手，是希羅多德等古典史料所描述的波斯步兵典型戰法。",
      },
      {
        name: "蘆葦箭",
        nameEn: "Reed Arrows",
        effect: "弓兵，遠程不死軍團和戰船的射擊速度提升 25%",
        note: "「蘆葦箭」字面指以蘆葦、竹管等中空植物莖桿製作箭桿的箭矢，相較實心木箭桿更輕、更具彈性，是古代波斯及中亞、近東地區弓箭工藝傳統中常見的箭桿材料；維基頁面本身並未針對此科技名稱提供更詳細的歷史考據，此處說明偏向該詞彙字面所指涉的通用弓箭工藝知識，而非特定歷史事件。",
      },
      {
        name: "鐮刀戰車",
        nameEn: "Scythed Chariots",
        effect: "戰車增加了踐踏半徑",
        note: "鐮刀戰車（scythed chariot）是古代近東與地中海世界一種在車輪軸上加裝長刃、行進時可切割敵軍步兵的戰車，阿契美尼德波斯是歷史上最著名的使用者之一：西元前331年高加米拉戰役（Battle of Gaugamela）中，大流士三世即曾部署鐮刀戰車對抗亞歷山大大帝的軍隊，但戰果並不理想。",
      },
      {
        name: "薩格理斯斧",
        nameEn: "Sagaris",
        effect: "騎兵對單位造成 +2 無法格擋的傷害",
        note: "「Sagaris」（薩格理斯）是古代斯基泰人與波斯人使用的一種長柄戰斧／戰鎬，斧刃通常狹長，單面或雙面開刃；古典史料（如希羅多德的著作）記載斯基泰人與馬薩革泰人以薩格理斯作戰，這種武器後來也為阿契美尼德波斯的騎兵與步兵所採用。維基頁面本身未對此科技名稱提供進一步的歷史考據段落，此處說明主要根據該詞彙在古代文獻中的通用記載。",
      },
    ],
    civBonuses: [
      "造船廠工作速度提升 15%",
      "從公民時代開始，城鎮中心可以單獨升級為總督府",
      "馬廄的科技研究提升 50%",
    ],
    teamBonus: "居住房舍建造速度快 +100%",
  },
  {
    icon: "🐘",
    nameZh: "波魯人",
    nameEn: "Puru",
    isChronicles: true,
    civType: "弓兵與大象文明",
    region: "南亞",
    architecture: "南亞建築",
    expansion: "世紀帝國II：編年史－亞歷山大大帝",
    uniqueUnit: "帕提優達長弓兵（Pattiyodha Longbowman）／薩納赫亞戰象（Sannāhya）",
    uniqueTechs: "古典二選一：瓦達瓦達（Vadhāvadha）／葉形箭鏃（Leaf-Headed Shafts）；帝國二選一：吠陀教義（Vedic Teachings）／斯坎達瓦拉斯堡壘強化（Skandhavaras）",
    desc: "《編年史：亞歷山大大帝》登場的古印度文明，獨有單位帕提優達長弓兵在近距離能造成額外傷害，薩納赫亞戰象則能抵抗剋制傷害與策反效果。",
    historicalBasis: [
      { nameZh: "波羅斯王國（旁遮普）", nameEn: "Pauravas — Kingdom of Porus", period: "西元前 4 世紀", note: "隨《Chronicles: Alexander the Great》加入，是遊戲系列首度描繪的古印度文明。文明以旁遮普地區的古國「波羅斯（Pauravas）」為核心原型，該國由波羅斯王（King Porus）領導、與亞歷山大大帝在西元前 326 年的希達斯皮斯河會戰交鋒而聞名，並旁及亞歷山大東征途中遭遇的其他北印度古代民族。波魯人被視為今日巴基斯坦與印度旁遮普人的祖先之一。遊戲主打大象與弓箭手，獨有單位「帕蒂約達長弓兵（Pattiyodha Longbowman）」近距離攻擊會增傷，「薩納赫亞戰象（Sannāhya）」則是抗策反、抗加成傷害但佔兩個人口的重裝戰象。" },
    ],
    iconTrivia:
      "波魯的文明圖徽／紋章疑似是一枚刻有大象圖案的銅幣，這類設計在歷史上的印度錢幣中相當常見。",
    watermarkTrivia:
      "決定版中波魯人的文明紋章疑似取材自一枚刻有大象圖案的古代銅幣；在古代印度錢幣中，大象是常見的圖案主題，反映大象在南亞戰爭、王權象徵與宗教文化中的重要地位。",
    castleReference:
      "波魯的堡壘同樣不是取材自真實古蹟，而是參考開源即時戰略遊戲《0 A.D.》裡的孔雀王朝要塞模型；該模型本身再往上溯，出自建築史家 Percy Brown 依桑吉（Sanchi）浮雕所繪的拘尸那揭羅（Kusinagara）城牆重建想像圖。",
  },
  {
    icon: "🏛️",
    nameZh: "羅馬人",
    nameEn: "Romans",
    civType: "步兵與騎兵文明",
    region: "義大利",
    architecture: "地中海建築",
    expansion: "世紀帝國II：羅馬再起",
    uniqueUnit: "無獨有單位（羅馬再起機制）",
    uniqueTechs: "弩砲（Ballistas）、禁衛軍突擊（Comitatenses）",
    desc: "《羅馬再起》資料片重現的古羅馬文明，與該資料片其他文明一樣沒有傳統的獨有單位或科技，改以文明加成塑造特色玩法。",
    historicalBasis: [
      { nameZh: "西羅馬帝國（羅馬與拉溫納）", nameEn: "Western Roman Empire — Rome & Ravenna", period: "羅馬帝國晚期", note: "隨《Return of Rome》資料片加入，對應以羅馬城與拉溫納為中心的西羅馬帝國。遊戲將羅馬人設計為步兵文明，同時擁有強力的蠍砲（Scorpion，造價大幅折減）與精良的海軍、重騎兵；獨有單位「軍團兵（Legionary）」是耐久的步兵、「百夫長（Centurion）」是能加強民兵線部隊的重騎兵。文明圖徽（鷹紋盾）取材自西羅馬帝國晚期取代禁衛軍的「帕拉蒂尼近衛軍（Palatini）」盾牌紋飾。" },
    ],
    iconTrivia:
      "決定版中羅馬人的文明圖徽是一面刻有「鷹徽」（Aquila）的盾牌，其設計取材自西羅馬帝國晚期禁衛部隊帕拉蒂尼（Palatini）所使用的盾牌紋章；鷹徽本是羅馬軍團的軍旗與象徵，代表軍團的榮譽與羅馬帝國的權威。",
    watermarkTrivia:
      "決定版中羅馬人的文明紋章呈現的是奧古斯都普里馬波爾塔像（Augustus of Prima Porta），這尊全身大理石雕像描繪首位羅馬皇帝奧古斯都，約可追溯至西元1世紀，1863年出土於其妻莉薇雅（Livia）的別墅遺址，是現存最著名的羅馬帝王肖像之一。",
    castleReference:
      "羅馬的城堡外觀近似多座羅馬「軍團要塞」（Castra）雙門樓的組合，包括匈牙利的孔特拉阿昆庫姆（Contra-Aquincum）、德國的比里齊亞納（Biriciana）與英格蘭的阿爾貝亞（Arbeia），並非重現單一特定城堡；城牆上的木造欄柵則參考了匈牙利費內克普茲塔（Fenékpuszta）羅馬要塞的重建樣貌。",
    castlePrototypeNames: [
      "孔特拉阿昆庫姆城門 Contra-Aquincum",
      "比里齊亞納城門 Biriciana",
      "阿爾貝亞城門 Arbeia",
    ],
    uniqueUnitDetails: [
      { name: "百夫長", nameEn: "Centurion", effect: "騎兵", note: "「百夫長」(Centurion)是古羅馬軍隊中的軍階名稱，字面意義即指統領一個「百人隊」(Centuria)的軍官，儘管羅馬帝國中後期一個百人隊的實際編制多半僅有80人左右而非字面上的百人；這個軍階制度後來也延續至中世紀的拜占庭軍隊，稱為「Kentarches」。遊戲中百夫長被設定為羅馬人的重騎兵獨有單位，並具備提升鄰近民兵系步兵移動與攻擊速度的光環能力，不過維基也指出，其頭盔式樣、馬鐙裝備與盾牌上的凱樂符號（Chi-Rho）等設計元素，其實混雜了不同時期羅馬軍隊的特徵，並非嚴格對應遊戲設定的晚期羅馬時代。" },
      { name: "軍團兵", nameEn: "Legionary", effect: "步兵", note: "軍團兵是羅馬人的獨有升級單位，讓長劍兵能直接躍升為等同冠軍兵等級的戰力，省去了兩手劍士與冠軍兵兩段升級所需的資源與時間。其造型考據取材自羅馬帝國晚期的軍備樣式：以貝爾卡索沃二號（Berkasovo II）出土文物為藍本的脊形頭盔、達爾馬提亞式束腰長衣、魚鱗甲、羅馬將領披風、寬鬆長褲與羅馬式便鞋，但配合的卻是一把凱爾特風格的鐵器時代長劍，而非同時期更典型的斯帕塔（Spatha）長劍；其盾牌紋樣同時也出現在遊戲中羅馬人與拜占庭人的城堡外觀上。" },
    ],
    uniqueTechDetails: [
      {
        name: "投射器",
        nameEn: "Ballistas",
        effect: "弩砲攻擊速度 +33%；戰船系單位攻擊 +2",
        note: "羅馬人於西元前146年併吞希臘城邦後，吸收了希臘先進的技術，其中包括希臘人（尤其是敘拉古的戴奧尼修斯一世）發展出的軍事器械技術；羅馬弩砲（ballista）正是承襲自希臘的扭力式（torsion）投射兵器，經羅馬人改良後廣泛用於野戰與圍城作戰。",
      },
      {
        name: "隨從軍",
        nameEn: "Comitatenses",
        effect: "民兵系單位、騎士系和百夫長訓練速度 +50% 並獲得衝鋒攻擊能力",
        note: "「Comitatenses」是拉丁文「comitatensis」的複數形，源自「comitatus」（隨扈，軍事上指野戰軍），該詞又源於「comes」（同伴、扈從）。隨從軍與其後的帕拉提尼（palatini）是羅馬帝國晚期野戰軍的主力部隊，取代了自馬略改革以來長期作為羅馬軍事骨幹的軍團步兵；相對於駐守邊境「界牆」（limes）的邊防軍（limitanei），隨從軍是機動部隊，負責因應帝國境內隨時可能爆發的入侵與大規模戰事。",
      },
    ],
    civBonuses: [
      "村民收集、建造和修復速度 +5%",
      "步兵護甲升級效果加倍",
      "弩砲金幣花費 -50%",
      "戰船系單位和德羅蒙戰艦 +1 近戰/+1 遠程護甲",
    ],
    teamBonus: "縮短弩砲的最小射程",
  },
];

// 對外的 civs：每一筆在模組載入時就套用過 data/civOverrides.json 的覆寫，全站不管
// 從哪裡讀 civs（首頁列表、詳細頁、修道院的文明分組……）都自動拿到後台改過的值，
// 不用每個呼叫端各自記得去疊一次。
export const civs: Civ[] = CIVS_DATA.map(applyCivOverrides);

export function getCivBySlug(slug: string): Civ | undefined {
  return civs.find((c) => slugify(c.nameEn) === slug);
}

// 後台編輯頁用：拿覆寫前的原始值來跟表單目前的值比較，判斷某個欄位是不是被改過、
// 「重設為原始值」要重設回什麼。
export function getRawCivByNameEn(nameEn: string): Civ | undefined {
  return CIVS_DATA.find((c) => c.nameEn === nameEn);
}
