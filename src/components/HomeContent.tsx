"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CivCard from "@/components/CivCard";
import MonasteryRow from "@/components/MonasteryRow";
import MonasteryExclusiveCard from "@/components/MonasteryExclusiveCard";
import {
  CONTINENTS,
  getCivContinent,
  getCivTypeTags,
  slugify,
  type Continent,
} from "@/lib/civMeta";
import { useVisitedSet } from "@/lib/visited";
import IconTooltip from "@/components/IconTooltip";
import type { MonasteryGroup } from "@/lib/monasteries";

type View = "civs" | "monasteries";

export type CivWithAssets = {
  nameZh: string;
  nameEn: string;
  civType: string;
  region: string;
  icon: string;
  iconSrc: string | null;
  watermarkSrc: string | null;
};

const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";
const plaqueClip = "polygon(3% 0, 97% 0, 100% 50%, 97% 100%, 3% 100%, 0 50%)";

export type FilterState = {
  continent: Continent | "";
  civType: string;
};

export default function HomeContent({
  civs,
  monasteryGroups,
}: {
  civs: CivWithAssets[];
  monasteryGroups: MonasteryGroup[];
}) {
  const [view, setView] = useState<View>("civs");
  const [filters, setFilters] = useState<FilterState>({
    continent: "",
    civType: "",
  });

  const civTypeOptions = useMemo(
    () =>
      Array.from(new Set(civs.flatMap((c) => getCivTypeTags(c.civType)))).sort(
        (a, b) => a.localeCompare(b, "zh-Hant"),
      ),
    [civs],
  );

  const visited = useVisitedSet();

  // 修道院總覽依共用文明數量分成兩群：多個文明共用的風格排成清單，只有 0～1 個文明的獨立成「限定」區塊
  const sharedMonasteryGroups = useMemo(
    () => monasteryGroups.filter((group) => group.civs.length > 1),
    [monasteryGroups],
  );
  const exclusiveMonasteryGroups = useMemo(
    () => monasteryGroups.filter((group) => group.civs.length <= 1),
    [monasteryGroups],
  );

  const filteredCivs = useMemo(() => {
    const result = civs.filter((civ) => {
      if (filters.continent && getCivContinent(civ.region) !== filters.continent) {
        return false;
      }
      if (filters.civType && !getCivTypeTags(civ.civType).includes(filters.civType)) {
        return false;
      }
      return true;
    });
    // 已到訪的文明優先排到前面，同一組內維持原本順序
    return [...result].sort(
      (a, b) => Number(!visited.has(a.nameEn)) - Number(!visited.has(b.nameEn)),
    );
  }, [civs, filters, visited]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-parchment md:flex-row">
      {/* 手機版標題列：篩選已移到右側內容區，右側改成文明／修道院切換 */}
      <div className="flex h-[50px] items-center justify-between border-b border-border-gold bg-parchment-panel px-4 md:hidden">
        <span className="flex items-center gap-1.5 text-sm font-bold text-brown">
          <span aria-hidden>⛩</span> 世界奇觀{" "}
          <span className="font-normal text-brown-soft">
            {view === "civs"
              ? `(${filteredCivs.length}/${civs.length})`
              : `(${monasteryGroups.length})`}
          </span>
        </span>

        <div className="flex gap-0.5 rounded-full border border-border-gold bg-white p-0.5">
          <button
            type="button"
            onClick={() => setView("civs")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
              view === "civs" ? "bg-gold-dark text-white" : "text-brown-soft"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3 shrink-0"
              aria-hidden
            >
              <path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-6h4v6" />
            </svg>
            文明
          </button>
          <button
            type="button"
            onClick={() => setView("monasteries")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
              view === "monasteries" ? "bg-gold-dark text-white" : "text-brown-soft"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3 shrink-0"
              aria-hidden
            >
              <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
              <path d="M6 21V11M18 21V11M4 21h16" />
            </svg>
            寺
          </button>
        </div>
      </div>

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
              {civs.length}
              <span className="ml-1 align-top text-sm font-normal lg:text-base">
                文明
              </span>
            </p>
          </div>
        </div>

        {/* 分區導覽牌：文明總覽／修道院總覽，切換右側內容區，不換頁 */}
        <div className="flex flex-col gap-2 px-3 lg:px-4">
          <button
            type="button"
            onClick={() => setView("civs")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-left transition-colors ${
              view === "civs"
                ? "bg-gold-dark text-white shadow-md"
                : "border-y border-border-gold bg-white text-brown-soft/70 hover:bg-parchment-panel hover:text-brown"
            }`}
            style={{ clipPath: plaqueClip }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-6h4v6" />
            </svg>
            <span
              className={`font-serif-tc text-xs lg:text-sm ${view === "civs" ? "font-bold" : "font-medium"}`}
            >
              文明總覽
            </span>
            <span
              className={`ml-auto text-[10px] font-normal tracking-wide ${view === "civs" ? "text-white/80" : "text-brown-soft/50"}`}
            >
              {civs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setView("monasteries")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-left transition-colors ${
              view === "monasteries"
                ? "bg-gold-dark text-white shadow-md"
                : "border-y border-border-gold bg-white text-brown-soft/70 hover:bg-parchment-panel hover:text-brown"
            }`}
            style={{ clipPath: plaqueClip }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
              <path d="M6 21V11M18 21V11M4 21h16" />
            </svg>
            <span
              className={`font-serif-tc text-xs lg:text-sm ${view === "monasteries" ? "font-bold" : "font-medium"}`}
            >
              修道院總覽
            </span>
            <span
              className={`ml-auto text-[10px] font-normal tracking-wide ${view === "monasteries" ? "text-white/80" : "text-brown-soft/50"}`}
            >
              {monasteryGroups.length}
            </span>
          </button>
        </div>

        {process.env.NODE_ENV === "development" && (
          <Link
            href="/admin/upload"
            aria-label="後台管理"
            title="後台管理"
            className="mt-auto flex items-center gap-1.5 self-start px-4 text-xs text-brown-soft/60 transition-colors hover:text-brown lg:px-6"
          >
            <span aria-hidden className="text-base">
              ⚙
            </span>
            後台管理
          </Link>
        )}
      </aside>

      {/* 右側內容：標題／篩選列固定不捲動，只有下方卡片區塊自己捲動 */}
      <main className="animate-page-in flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0 p-4 pb-0 md:p-6 md:pb-0">
          <header className="border-y-8 border-double border-gold-dark bg-white px-4 py-3 md:px-8 md:py-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
                {view === "civs" ? "文明總覽" : "修道院總覽"}
              </h1>
              <p className="text-xs italic tracking-wide text-brown-soft md:text-sm">
                {view === "civs"
                  ? "AoE II World Wonders"
                  : "AoE II Monastery Architecture Sets"}
              </p>
            </div>
          </header>

          {view === "civs" && (
            <div className="flex items-center justify-between gap-3 bg-parchment py-3">
              <p className="text-xs font-semibold tracking-wide text-brown md:text-sm">
                已到訪：{visited.size}
              </p>

              <div className="flex items-center gap-2">
                <select
                  value={filters.continent}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      continent: e.target.value as Continent | "",
                    }))
                  }
                  className="min-w-0 rounded border border-border-gold bg-white px-2 py-1.5 text-xs text-brown-soft lg:text-sm"
                >
                  <option value="">地區</option>
                  {CONTINENTS.map((continent) => (
                    <option key={continent} value={continent}>
                      {continent}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.civType}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, civType: e.target.value }))
                  }
                  className="min-w-0 rounded border border-border-gold bg-white px-2 py-1.5 text-xs text-brown-soft lg:text-sm"
                >
                  <option value="">文明分類</option>
                  {civTypeOptions.map((civType) => (
                    <option key={civType} value={civType}>
                      {civType}
                    </option>
                  ))}
                </select>

                <IconTooltip label="清除篩選">
                  <button
                    type="button"
                    onClick={() => setFilters({ continent: "", civType: "" })}
                    aria-label="清除篩選"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border-gold bg-gold-dark text-white transition-colors hover:bg-brown"
                  >
                    ↺
                  </button>
                </IconTooltip>
              </div>
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-4 md:p-6 md:pt-4">
          {view === "civs" ? (
            filteredCivs.length === 0 ? (
              <p className="py-16 text-center text-sm text-brown-soft">
                沒有符合條件的文明
              </p>
            ) : (
              /* 網格改為：手機 2 欄 -> lg 3 欄 -> xl 4 欄 -> 2xl 5 欄 */
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {filteredCivs.map((civ, index) => (
                  <CivCard
                    key={civ.nameEn}
                    href={`/civs/${slugify(civ.nameEn)}`}
                    iconSrc={civ.iconSrc}
                    icon={civ.icon}
                    nameZh={civ.nameZh}
                    nameEn={civ.nameEn}
                    civType={civ.civType}
                    watermarkSrc={civ.watermarkSrc}
                    priority={index === 0}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="flex flex-col gap-10">
              <section>
                <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                  <h2 className="font-serif-tc text-xl font-black text-brown">共用建築風格</h2>
                  <span className="shrink-0 text-xs text-brown-soft">依共用文明數量排序</span>
                </div>
                <div className="flex flex-col gap-3.5">
                  {sharedMonasteryGroups.map((group) => (
                    <MonasteryRow key={group.id} group={group} />
                  ))}
                </div>
              </section>

              {exclusiveMonasteryGroups.length > 0 && (
                <section>
                  <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                    <h2 className="font-serif-tc text-xl font-black text-brown">文明限定建築</h2>
                    <span className="shrink-0 text-xs text-brown-soft">全遊戲僅此一家</span>
                  </div>
                  <div className="rounded-2xl border border-gold bg-parchment-header p-5">
                    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                      {exclusiveMonasteryGroups.map((group) => (
                        <MonasteryExclusiveCard key={group.id} group={group} />
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
