import { civs, resolveCivIcon, resolveCivWatermark, slugify } from "@/lib/civs";
import CivCard from "@/components/CivCard";
import MobileFilterAccordion from "@/components/MobileFilterAccordion";

const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-parchment md:h-screen md:flex-row md:overflow-hidden">
      {/* 手機版：50px 導覽列，點擊「篩選」才下拉展開篩選欄位 */}
      <MobileFilterAccordion />

      {/* 左側側邊欄：桌機版才顯示；md:w-64 (256px) -> lg:w-72 (288px) -> xl:w-80 (320px) 階梯式縮放 */}
      <aside className="hidden shrink-0 flex-col gap-6 border-b border-border-gold bg-parchment-panel pb-8 md:flex md:h-full md:w-64 md:overflow-y-auto md:border-b-0 md:border-r lg:w-72 xl:w-80">
        {/* 景點地圖 標籤 */}
        <div
          className="mx-6 bg-gold-dark px-[5px] pb-[5px] pt-0 shadow-md lg:mx-8 xl:mx-10"
          style={{ clipPath: badgeClip }}
        >
          <div
            className="flex flex-col items-center gap-1 bg-white px-4 pb-8 pt-6 text-center text-brown lg:px-6 lg:pb-10 lg:pt-8"
            style={{ clipPath: badgeClip }}
          >
            <p className="font-serif-tc text-xl font-bold leading-tight tracking-wide lg:text-2xl">
              世界
            </p>
            <p className="font-serif-tc text-xl font-bold leading-tight tracking-wide lg:text-2xl">
              奇觀
            </p>
            <p className="mt-1 text-[11px] italic tracking-widest text-brown-soft lg:text-xs">
              Aesthetic Expedition
            </p>
            <p className="text-[11px] tracking-widest text-brown-soft lg:text-xs">
              美學遠征隊
            </p>
            <p className="mt-2 text-3xl font-bold lg:text-4xl">
              59
              <span className="ml-1 align-top text-sm font-normal lg:text-base">
                文明
              </span>
            </p>
          </div>
        </div>

        {/* 快速搜尋 */}
        <div className="flex flex-col gap-3 px-4 lg:px-6">
          <p className="text-center text-xs font-semibold tracking-widest text-brown lg:text-sm">
            快速搜尋
          </p>

          <select
            defaultValue="美洲"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option>美洲</option>
            <option>歐洲</option>
            <option>亞洲</option>
            <option>非洲</option>
          </select>

          <select
            defaultValue=""
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option value="" disabled>
              國家
            </option>
          </select>

          <select
            defaultValue="世界100大文化奇景"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option>海軍文明</option>
          </select>

          <div className="flex flex-col gap-1.5">
            <p className="text-center text-xs font-semibold tracking-widest text-brown lg:text-sm">
              關鍵字搜尋
            </p>
            <input
              type="text"
              className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
            />
          </div>

          <button className="mt-1 w-full rounded bg-gold-dark py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brown lg:text-sm">
            🔍 搜尋
          </button>
        </div>
      </aside>

      {/* 右側內容 */}
      <main className="animate-page-in flex flex-1 flex-col md:h-full md:overflow-y-auto">
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          <header className="sticky top-0 z-10 border-y-8 border-double border-gold-dark bg-white px-4 py-3 md:px-8 md:py-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
                文明總覽
              </h1>
              <p className="text-xs italic tracking-wide text-brown-soft md:text-sm">
                AoE II World Wonders
              </p>
            </div>
          </header>

          <section className="flex-1">
            {/* 網格改為：手機 2 欄 -> lg 3 欄 -> xl 4 欄 -> 2xl 5 欄 */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {civs.map((civ) => {
                const iconSrc = resolveCivIcon(civ.nameEn);
                const watermarkSrc = resolveCivWatermark(civ.nameEn);
                return (
                  <CivCard
                    key={civ.nameEn}
                    href={`/civs/${slugify(civ.nameEn)}`}
                    iconSrc={iconSrc}
                    icon={civ.icon}
                    nameZh={civ.nameZh}
                    nameEn={civ.nameEn}
                    civType={civ.civType}
                    watermarkSrc={watermarkSrc}
                  />
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}