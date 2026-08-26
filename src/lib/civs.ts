import fs from "node:fs";
import path from "node:path";

const CIV_IMAGE_DIR = path.join(process.cwd(), "public", "images", "civs");
const CIV_ICON_DIR = path.join(CIV_IMAGE_DIR, "icons");
const CIV_IMAGE_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];

export function slugify(nameEn: string): string {
  return nameEn.toLowerCase();
}

// 奇觀建築照片，只在詳細頁使用
export function resolveCivImage(nameEn: string): string | null {
  const slug = slugify(nameEn);
  for (const ext of CIV_IMAGE_EXTENSIONS) {
    if (fs.existsSync(path.join(CIV_IMAGE_DIR, `${slug}${ext}`))) {
      return `/images/civs/${slug}${ext}`;
    }
  }
  return null;
}

// 文明圖示，首頁卡片用
export function resolveCivIcon(nameEn: string): string | null {
  const slug = slugify(nameEn);
  for (const ext of CIV_IMAGE_EXTENSIONS) {
    if (fs.existsSync(path.join(CIV_ICON_DIR, `${slug}${ext}`))) {
      return `/images/civs/icons/${slug}${ext}`;
    }
  }
  return null;
}

export type Civ = {
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  region: string;
  architecture: string;
  expansion: string;
  uniqueUnit: string;
  desc: string;
};

export const civs: Civ[] = [
  {
    icon: "🏰",
    nameZh: "法蘭克人",
    nameEn: "Franks",
    civType: "騎兵文明",
    region: "西歐",
    architecture: "西歐建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "投斧兵（Throwing Axeman）",
    desc: "以卡洛林王朝與中世紀法蘭西為原型，農場升級全部免費，騎乘單位額外獲得20%生命值，獨有單位投斧兵能在遠距離投擲戰斧。",
  },
  {
    icon: "🏯",
    nameZh: "中國人",
    nameEn: "Chinese",
    civType: "弓箭文明",
    region: "東亞",
    architecture: "東亞建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "諸葛弩（Chu Ko Nu）",
    desc: "開局多3名村民但初始資源較少，科技花費隨時代遞減，獨有單位諸葛弩可連續射出多支箭矢，火力驚人。",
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
    desc: "步兵攻擊速度自封建時代起提升33%，漁船生命值加倍且工作更快，獨有單位武士對敵方獨有單位有額外加成。",
  },
  {
    icon: "🏛️",
    nameZh: "拜占庭人",
    nameEn: "Byzantines",
    civType: "防禦文明",
    region: "地中海",
    architecture: "地中海建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "鐵甲聖騎兵（Cataphract）",
    desc: "建築、城牆與農場的生命值上限隨時代提升，駱駝騎兵、掠奪者與長矛兵系列便宜25%，晉升帝王時代費用減少三分之一。獨有單位鐵甲聖騎兵是擅長對抗步兵與駱駝騎兵的重裝騎兵，配合防禦向的科技組合，很適合打持久戰、以守代攻的玩法，也是拜占庭在多人對戰中經常被稱為「全能」文明的原因。",
  },
  {
    icon: "🛕",
    nameZh: "馬雅人",
    nameEn: "Mayans",
    civType: "弓箭文明",
    region: "中美洲",
    architecture: "美洲建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "羽飾弓箭手（Plumed Archer）",
    desc: "中美洲文明，步行弓箭手隨時代遞減造價，城牆造價減半，資源存量也比其他文明多兩成。獨有單位羽飾弓箭手擁有更高的生命值與護甲、移動速度也較快，攻擊力則略低於一般弓箭手，適合以數量與機動性彌補單體輸出的不足，搭配鷹眼戰士系列可以組成相當靈活的騷擾部隊。",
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
    desc: "以薩珊、薩法維等波斯王朝為原型，開局多50食物與50木材，城鎮中心與碼頭生命值加倍。獨有單位戰象生命值高達620，是遊戲中最耐打的單位之一，但移動緩慢，需要善用其對建築的加成傷害。",
  },
  {
    icon: "🗿",
    nameZh: "阿茲特克人",
    nameEn: "Aztecs",
    civType: "步兵文明",
    region: "中美洲",
    architecture: "美洲建築",
    expansion: "世紀帝國II：征服者入侵",
    uniqueUnit: "美洲豹戰士（Jaguar Warrior）",
    desc: "開局附贈鷹眼偵察兵，村民額外負重加成帶來穩定的經濟優勢。獨有單位美洲豹戰士每擊殺一名敵方軍事單位就會提升攻擊力，是相當強勢的步兵剋制單位。",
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
    desc: "以滿者伯夷、室利佛逝等東南亞海上王國為原型，升級時代速度加快66%，步兵護甲升級全部免費。獨有單位克里士短劍兵造價低廉、只佔半人口空間，適合大量生產打人海戰術；碼頭可升級為能連射箭矢的港口建築，海軍戰力同樣不容小覷。",
  },
  {
    icon: "🏺",
    nameZh: "薩拉森人",
    nameEn: "Saracens",
    civType: "駱駝文明",
    region: "中東",
    architecture: "中東建築",
    expansion: "世紀帝國II：帝王世紀",
    uniqueUnit: "馬木路克（Mameluke）",
    desc: "以中東地區為背景，駱駝騎兵與馬木路克額外獲得生命值加成，戰船攻擊速度提升25%。獨有單位馬木路克能在遠距離投擲武器剋制騎兵，是相當靈活的駱駝系單位。",
  },
  {
    icon: "🏰",
    nameZh: "斯拉夫人",
    nameEn: "Slavs",
    civType: "步兵文明",
    region: "東歐",
    architecture: "東歐建築",
    expansion: "世紀帝國II：遺忘帝國",
    uniqueUnit: "波雅爾（Boyar）",
    desc: "農夫工作速度加快15%，攻城武器造價便宜15%。獨有單位波雅爾是重裝騎兵，格擋近戰傷害的能力強，但相對不耐遠程攻擊。",
  },
];

export function getCivBySlug(slug: string): Civ | undefined {
  return civs.find((c) => slugify(c.nameEn) === slug);
}
