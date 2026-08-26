import Image from "next/image";
import Link from "next/link";
import { civs, resolveCivIcon, slugify } from "@/lib/civs";

const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";
const CARD_ICON_HEIGHT = "h-28";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-parchment md:h-screen md:flex-row md:overflow-hidden">
      {/* 左側側邊欄：桌機固定不隨頁面捲動，行動裝置改為堆疊在上方 */}
      <aside className="flex w-full shrink-0 flex-col gap-8 border-b border-border-gold bg-parchment-panel pb-10 md:h-full md:w-96 md:overflow-y-auto md:border-b-0 md:border-r">
        {/* 景點地圖 標籤：外層金色作為邊框，內層白底黑字 */}
        <div
          className="mx-8 bg-gold-dark px-[6px] pb-[6px] pt-0 shadow-md md:mx-12"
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
              59
              <span className="ml-1 align-top text-base font-normal">
                文明
              </span>
            </p>
          </div>
        </div>

        {/* 快速搜尋 */}
        <div className="flex flex-col gap-4 px-6 md:px-8">
          <p className="text-center text-sm font-semibold tracking-widest text-brown">
            快速搜尋
          </p>

          <select
            defaultValue="美洲"
            className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
          >
            <option>美洲</option>
            <option>歐洲</option>
            <option>亞洲</option>
            <option>非洲</option>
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
            <option>海軍文明</option>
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

      {/* 右側內容：桌機可獨立捲動，行動裝置隨整頁捲動 */}
      <main className="flex flex-1 flex-col gap-6 p-4 md:h-full md:overflow-y-auto md:p-6">
        <header className="border-y-8 border-double border-gold-dark bg-white px-4 py-4 md:px-10 md:py-6">
          <div className="flex flex-col items-center gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-4">
            <div className="hidden md:block" />
            <div className="flex flex-col items-center text-center">
              <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-3xl">
                世界奇觀
              </h1>
              <p className="text-xs italic tracking-wide text-brown-soft md:text-sm">
                AoE II World Wonders
              </p>
            </div>
            <div className="flex justify-center gap-2 md:justify-end md:gap-3">
              <button className="flex items-center gap-1 rounded bg-gold-dark px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brown md:px-4 md:py-2 md:text-sm">
                🏠 回首頁
              </button>
              <button className="flex items-center gap-1 rounded bg-gold-dark px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brown md:px-4 md:py-2 md:text-sm">
                🚩 回地圖
              </button>
            </div>
          </div>
        </header>

        <section className="flex-1">
          <div className="columns-2 gap-4 sm:columns-3 md:columns-2 lg:columns-4 xl:columns-5">
            {civs.map((civ) => {
              const iconSrc = resolveCivIcon(civ.nameEn);
              return (
                <Link
                  key={civ.nameEn}
                  href={`/civs/${slugify(civ.nameEn)}`}
                  className="mb-4 flex break-inside-avoid flex-col border border-border-gold bg-white shadow-sm transition-shadow hover:shadow-lg"
                >
                  <div
                    className={`relative flex items-center justify-center bg-white ${CARD_ICON_HEIGHT}`}
                  >
                    {iconSrc ? (
                      <Image
                        src={iconSrc}
                        alt={`${civ.nameZh} ${civ.nameEn}`}
                        fill
                        className="object-contain p-3"
                        sizes="112px"
                      />
                    ) : (
                      <span className="text-5xl">{civ.icon}</span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-1 overflow-hidden whitespace-nowrap">
                      <span className="shrink-0 text-gold-dark">◈</span>
                      <span className="shrink-0 text-lg font-bold text-brown">
                        {civ.nameZh}
                      </span>
                      <span className="truncate text-sm text-brown-soft">
                        {civ.nameEn}
                        <span className="ml-1 text-gold-dark">
                          ‧ {civ.civType}
                        </span>
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-brown-soft">
                      {civ.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
