import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";

const CIV_IMAGE_DIR = path.join(process.cwd(), "public", "images", "civs");
const CIV_IMAGE_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];

function resolveCivImage(nameEn: string): string | null {
  const slug = nameEn.toLowerCase();
  for (const ext of CIV_IMAGE_EXTENSIONS) {
    if (fs.existsSync(path.join(CIV_IMAGE_DIR, `${slug}${ext}`))) {
      return `/images/civs/${slug}${ext}`;
    }
  }
  return null;
}

type WonderCard = {
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  desc: string;
  aspect: "aspect-video" | "aspect-[4/3]" | "aspect-square" | "aspect-[3/4]";
};

const cards: WonderCard[] = [
  {
    icon: "🏰",
    nameZh: "法蘭克人",
    nameEn: "Franks",
    civType: "騎兵文明",
    desc: "以卡洛林王朝與中世紀法蘭西為原型，農場升級全部免費，騎乘單位額外獲得20%生命值，獨有單位投斧兵能在遠距離投擲戰斧。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🏯",
    nameZh: "中國人",
    nameEn: "Chinese",
    civType: "弓箭文明",
    desc: "開局多3名村民但初始資源較少，科技花費隨時代遞減，獨有單位諸葛弩可連續射出多支箭矢，火力驚人。",
    aspect: "aspect-video",
  },
  {
    icon: "⛩️",
    nameZh: "日本人",
    nameEn: "Japanese",
    civType: "步兵文明",
    desc: "步兵攻擊速度自封建時代起提升33%，漁船生命值加倍且工作更快，獨有單位武士對敵方獨有單位有額外加成。",
    aspect: "aspect-square",
  },
  {
    icon: "🏛️",
    nameZh: "拜占庭人",
    nameEn: "Byzantines",
    civType: "防禦文明",
    desc: "建築、城牆與農場的生命值上限隨時代提升，駱駝騎兵、掠奪者與長矛兵系列便宜25%，晉升帝王時代費用減少三分之一。獨有單位鐵甲聖騎兵是擅長對抗步兵與駱駝騎兵的重裝騎兵，配合防禦向的科技組合，很適合打持久戰、以守代攻的玩法，也是拜占庭在多人對戰中經常被稱為「全能」文明的原因。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🛕",
    nameZh: "馬雅人",
    nameEn: "Mayans",
    civType: "弓箭文明",
    desc: "中美洲文明，步行弓箭手隨時代遞減造價，城牆造價減半，資源存量也比其他文明多兩成。獨有單位羽飾弓箭手擁有更高的生命值與護甲、移動速度也較快，攻擊力則略低於一般弓箭手，適合以數量與機動性彌補單體輸出的不足，搭配鷹眼戰士系列可以組成相當靈活的騷擾部隊。",
    aspect: "aspect-[3/4]",
  },
  {
    icon: "🕌",
    nameZh: "波斯人",
    nameEn: "Persians",
    civType: "騎兵文明",
    desc: "以薩珊、薩法維等波斯王朝為原型，開局多50食物與50木材，城鎮中心與碼頭生命值加倍。獨有單位戰象生命值高達620，是遊戲中最耐打的單位之一，但移動緩慢，需要善用其對建築的加成傷害。",
    aspect: "aspect-video",
  },
  {
    icon: "🗿",
    nameZh: "阿茲特克人",
    nameEn: "Aztecs",
    civType: "步兵文明",
    desc: "開局附贈鷹眼偵察兵，村民額外負重加成帶來穩定的經濟優勢。獨有單位美洲豹戰士每擊殺一名敵方軍事單位就會提升攻擊力，是相當強勢的步兵剋制單位。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🛖",
    nameZh: "馬來人",
    nameEn: "Malay",
    civType: "海軍文明",
    desc: "以滿者伯夷、室利佛逝等東南亞海上王國為原型，升級時代速度加快66%，步兵護甲升級全部免費。獨有單位克里士短劍兵造價低廉、只佔半人口空間，適合大量生產打人海戰術；碼頭可升級為能連射箭矢的港口建築，海軍戰力同樣不容小覷。",
    aspect: "aspect-square",
  },
  {
    icon: "🏺",
    nameZh: "薩拉森人",
    nameEn: "Saracens",
    civType: "駱駝文明",
    desc: "以中東地區為背景，駱駝騎兵與馬木路克額外獲得生命值加成，戰船攻擊速度提升25%。獨有單位馬木路克能在遠距離投擲武器剋制騎兵，是相當靈活的駱駝系單位。",
    aspect: "aspect-video",
  },
  {
    icon: "🏰",
    nameZh: "斯拉夫人",
    nameEn: "Slavs",
    civType: "步兵文明",
    desc: "農夫工作速度加快15%，攻城武器造價便宜15%。獨有單位波雅爾是重裝騎兵，格擋近戰傷害的能力強，但相對不耐遠程攻擊。",
    aspect: "aspect-[3/4]",
  },
];

export default function Home() {
  return (
    <div className="flex h-screen overflow-hidden bg-parchment">
      {/* 左側側邊欄：固定不隨頁面捲動 */}
      <aside className="flex h-full w-96 shrink-0 flex-col gap-8 overflow-y-auto border-r border-border-gold bg-parchment-panel pb-10">
        {/* 景點地圖 標籤：外層金色作為邊框，內層白底黑字 */}
        <div
          className="mx-12 bg-gold-dark px-[6px] pb-[6px] pt-0 shadow-md"
          style={{ clipPath: badgeClip }}
        >
          <div
            className="flex flex-col items-center gap-1 bg-white px-6 pb-10 pt-8 text-center text-brown"
            style={{ clipPath: badgeClip }}
          >
            <p className="font-serif-tc text-2xl font-bold leading-tight tracking-wide">
              世界
            </p>
            <p className="font-serif-tc text-2xl font-bold leading-tight tracking-wide">
              奇觀
            </p>
            <p className="mt-2 text-xs italic tracking-widest text-brown-soft">
              Aesthetic Expedition
            </p>
            <p className="text-xs tracking-widest text-brown-soft">
              美學遠征隊
            </p>
            <p className="mt-2 text-4xl font-bold">
              57
              <span className="ml-1 align-top text-base font-normal">
                文明
              </span>
            </p>
          </div>
        </div>

        {/* 快速搜尋 */}
        <div className="flex flex-col gap-4 px-8">
          <p className="text-center text-sm font-semibold tracking-widest text-brown">
            快速搜尋
          </p>

          <select
            defaultValue="美洲"
            className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
          >
            <option>美洲</option>
          </select>

          <select
            defaultValue=""
            className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
          >
            <option value="" disabled>
              國家
            </option>
          </select>

          <select
            defaultValue="世界100大文化奇景"
            className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
          >
            <option>世界100大文化奇景</option>
          </select>

          <div className="flex flex-col gap-2">
            <p className="text-center text-sm font-semibold tracking-widest text-brown">
              關鍵字搜尋
            </p>
            <input
              type="text"
              className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
            />
          </div>

          <button className="mt-2 w-full rounded bg-gold-dark py-2 text-sm font-semibold text-white transition-colors hover:bg-brown">
            🔍 搜尋
          </button>
        </div>
      </aside>

      {/* 右側內容：可獨立捲動 */}
      <main className="flex h-full flex-1 flex-col gap-6 overflow-y-auto p-6">
        <header className="border-y-8 border-double border-gold-dark bg-white px-10 py-6">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div />
            <div className="flex flex-col items-center text-center">
              <h1 className="font-serif-tc text-3xl font-bold tracking-widest text-brown">
                世界奇觀
              </h1>
              <p className="text-sm italic tracking-wide text-brown-soft">
                AoE II World Wonders
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button className="flex items-center gap-1 rounded bg-gold-dark px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brown">
                🏠 回首頁
              </button>
              <button className="flex items-center gap-1 rounded bg-gold-dark px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brown">
                🚩 回地圖
              </button>
            </div>
          </div>
        </header>

        <section className="flex-1">
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5">
            {cards.map((card) => {
              const imageSrc = resolveCivImage(card.nameEn);
              return (
              <article
                key={card.nameEn}
                className="mb-6 break-inside-avoid border border-border-gold bg-white shadow-sm"
              >
                {imageSrc ? (
                  <div className={`relative ${card.aspect}`}>
                    <Image
                      src={imageSrc}
                      alt={`${card.nameZh} ${card.nameEn}`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1536px) 20vw, (min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                ) : (
                  <div
                    className={`flex items-center justify-center bg-gradient-to-br from-gold-light to-gold-dark ${card.aspect}`}
                  >
                    <span className="text-5xl">{card.icon}</span>
                  </div>
                )}
                <div className="p-4">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-gold-dark">◈</span>
                    <span className="text-lg font-bold text-brown">
                      {card.nameZh}
                    </span>
                    <span className="text-base text-brown-soft">
                      {card.nameEn}
                      <span className="ml-1 text-gold-dark">
                        ‧ {card.civType}
                      </span>
                    </span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-brown-soft">
                    {card.desc}
                  </p>
                </div>
              </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
