"use client";

import { useMemo, useState } from "react";
import CivCard from "@/components/CivCard";
import MobileFilterAccordion from "@/components/MobileFilterAccordion";
import {
  CONTINENTS,
  getCivContinent,
  getCivTypeTags,
  slugify,
  type Continent,
} from "@/lib/civMeta";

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

export type FilterState = {
  continent: Continent | "";
  civName: string;
  civType: string;
  keyword: string;
};

export default function HomeContent({ civs }: { civs: CivWithAssets[] }) {
  const [filters, setFilters] = useState<FilterState>({
    continent: "",
    civName: "",
    civType: "",
    keyword: "",
  });

  const civOptions = useMemo(
    () => [...civs].sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
    [civs],
  );

  const civTypeOptions = useMemo(
    () =>
      Array.from(new Set(civs.flatMap((c) => getCivTypeTags(c.civType)))).sort(
        (a, b) => a.localeCompare(b, "zh-Hant"),
      ),
    [civs],
  );

  const filteredCivs = useMemo(() => {
    const keyword = filters.keyword.trim().toLowerCase();
    return civs.filter((civ) => {
      if (filters.continent && getCivContinent(civ.region) !== filters.continent) {
        return false;
      }
      if (filters.civName && civ.nameEn !== filters.civName) {
        return false;
      }
      if (filters.civType && !getCivTypeTags(civ.civType).includes(filters.civType)) {
        return false;
      }
      if (
        keyword &&
        !civ.nameZh.toLowerCase().includes(keyword) &&
        !civ.nameEn.toLowerCase().includes(keyword)
      ) {
        return false;
      }
      return true;
    });
  }, [civs, filters]);

  return (
    <div className="flex min-h-screen flex-col bg-parchment md:h-screen md:flex-row md:overflow-hidden">
      {/* 手機版：50px 導覽列，點擊「篩選」才下拉展開篩選欄位 */}
      <MobileFilterAccordion
        totalCount={civs.length}
        resultCount={filteredCivs.length}
        filters={filters}
        onFiltersChange={setFilters}
        civOptions={civOptions}
        civTypeOptions={civTypeOptions}
      />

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

        {/* 快速搜尋 */}
        <div className="flex flex-col gap-3 px-4 lg:px-6">
          <p className="text-center text-xs font-semibold tracking-widest text-brown lg:text-sm">
            快速搜尋
          </p>

          <select
            value={filters.continent}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                continent: e.target.value as Continent | "",
              }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option value="">地區</option>
            {CONTINENTS.map((continent) => (
              <option key={continent} value={continent}>
                {continent}
              </option>
            ))}
          </select>

          <select
            value={filters.civName}
            onChange={(e) =>
              setFilters((f) => ({ ...f, civName: e.target.value }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option value="">文明</option>
            {civOptions.map((civ) => (
              <option key={civ.nameEn} value={civ.nameEn}>
                {civ.nameZh}({civ.nameEn})
              </option>
            ))}
          </select>

          <select
            value={filters.civType}
            onChange={(e) =>
              setFilters((f) => ({ ...f, civType: e.target.value }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
          >
            <option value="">文明分類</option>
            {civTypeOptions.map((civType) => (
              <option key={civType} value={civType}>
                {civType}
              </option>
            ))}
          </select>

          <div className="flex flex-col gap-1.5">
            <p className="text-center text-xs font-semibold tracking-widest text-brown lg:text-sm">
              關鍵字搜尋
            </p>
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) =>
                setFilters((f) => ({ ...f, keyword: e.target.value }))
              }
              placeholder="輸入文明名稱"
              className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft lg:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setFilters({ continent: "", civName: "", civType: "", keyword: "" })
            }
            className="mt-1 w-full rounded bg-gold-dark py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brown lg:text-sm"
          >
            ↺ 清除篩選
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
            {filteredCivs.length === 0 ? (
              <p className="py-16 text-center text-sm text-brown-soft">
                沒有符合條件的文明
              </p>
            ) : (
              /* 網格改為：手機 2 欄 -> lg 3 欄 -> xl 4 欄 -> 2xl 5 欄 */
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {filteredCivs.map((civ) => (
                  <CivCard
                    key={civ.nameEn}
                    href={`/civs/${slugify(civ.nameEn)}`}
                    iconSrc={civ.iconSrc}
                    icon={civ.icon}
                    nameZh={civ.nameZh}
                    nameEn={civ.nameEn}
                    civType={civ.civType}
                    watermarkSrc={civ.watermarkSrc}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
