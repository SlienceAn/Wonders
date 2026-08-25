const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";

type WonderCard = {
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  desc: string;
  aspect: "aspect-video" | "aspect-[4/3]" | "aspect-square" | "aspect-[3/4]";
  starred?: boolean;
};

const cards: WonderCard[] = [
  {
    icon: "🏰",
    nameZh: "法蘭克人",
    nameEn: "Franks",
    civType: "騎兵文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🏯",
    nameZh: "中國人",
    nameEn: "Chinese",
    civType: "弓箭文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。這裡會放文明背景與奇觀建築的簡短說明。",
    aspect: "aspect-video",
  },
  {
    icon: "⛩️",
    nameZh: "日本人",
    nameEn: "Japanese",
    civType: "步兵文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。",
    aspect: "aspect-square",
  },
  {
    icon: "🏛️",
    nameZh: "拜占庭人",
    nameEn: "Byzantines",
    civType: "防禦文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。這段預留較長篇幅，之後可以放完整的歷史背景、建築風格特色，以及該文明在戰役中的登場說明，用來測試卡片在內容較多時的排版效果。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🛕",
    nameZh: "馬雅人",
    nameEn: "Mayans",
    civType: "弓箭文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。這段同樣預留較長篇幅，方便之後補上完整的文明歷史與奇觀建築說明，並觀察多欄排版下卡片高度交錯的視覺效果。",
    aspect: "aspect-[3/4]",
    starred: true,
  },
  {
    icon: "🕌",
    nameZh: "波斯人",
    nameEn: "Persians",
    civType: "騎兵文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。",
    aspect: "aspect-video",
  },
  {
    icon: "🗿",
    nameZh: "阿茲特克人",
    nameEn: "Aztecs",
    civType: "步兵文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。之後補上文明加成、獨有單位與奇觀外觀介紹。",
    aspect: "aspect-[4/3]",
  },
  {
    icon: "🛖",
    nameZh: "馬來人",
    nameEn: "Malay",
    civType: "海軍文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。之後這裡會放滿者伯夷、室利佛逝的歷史背景，以及加查馬達戰役的年代軸說明。",
    aspect: "aspect-square",
  },
  {
    icon: "🏺",
    nameZh: "薩拉森人",
    nameEn: "Saracens",
    civType: "駱駝文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。",
    aspect: "aspect-video",
  },
  {
    icon: "🏰",
    nameZh: "斯拉夫人",
    nameEn: "Slavs",
    civType: "步兵文明",
    desc: "文明介紹文字（範例，之後替換為正式內容）。",
    aspect: "aspect-[3/4]",
    starred: true,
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
                世界100大文化奇景
              </h1>
              <p className="text-sm italic tracking-wide text-brown-soft">
                World Top 100 culture wonders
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
            {cards.map((card) => (
              <article
                key={card.nameEn}
                className="mb-6 break-inside-avoid border border-border-gold bg-white shadow-sm"
              >
                <div
                  className={`flex items-center justify-center bg-gradient-to-br from-gold-light to-gold-dark ${card.aspect}`}
                >
                  <span className="text-5xl">{card.icon}</span>
                </div>
                <div className="p-4">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-gold-dark">◈</span>
                    <span className="text-lg font-bold text-brown">
                      {card.nameZh}
                      {card.starred && (
                        <span className="text-gold-dark">★</span>
                      )}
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
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
