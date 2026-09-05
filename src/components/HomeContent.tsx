"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CivCard from "@/components/CivCard";
import MonasteryRow from "@/components/MonasteryRow";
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

export type FilterState = {
  continent: Continent | "";
  civType: string;
};

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

export default function HomeContent({
  civs,
  monasteryGroups,
}: {
  civs: CivWithAssets[];
  monasteryGroups: MonasteryGroup[];
}) {
  const router = useRouter();
  const [view, setView] = useState<View>("civs");
  const [filters, setFilters] = useState<FilterState>({
    continent: "",
    civType: "",
  });
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);

  // 文明詳細頁的底部列可以直接跳來「修道院總覽」（DetailBottomBar），跳轉前會在
  // sessionStorage 留一個一次性旗標；用 effect 讀取而不是初始值，避免 SSR／客戶端
  // 首次渲染結果不一致（一次性消費 sessionStorage 旗標沒有更輕量的替代寫法）
  useEffect(() => {
    try {
      if (sessionStorage.getItem("homeInitialView") === "monasteries") {
        sessionStorage.removeItem("homeInitialView");
        // eslint-disable-next-line react-hooks/set-state-in-effect -- 掛載後一次性讀取 sessionStorage 旗標決定初始檢視，無法在渲染期間安全讀取瀏覽器儲存
        setView("monasteries");
      }
    } catch {
      // sessionStorage 不可用（如無痕模式）——維持預設的文明總覽
    }
  }, []);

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
    const q = search.trim().toLowerCase();
    const result = civs.filter((civ) => {
      if (filters.continent && getCivContinent(civ.region) !== filters.continent) {
        return false;
      }
      if (filters.civType && !getCivTypeTags(civ.civType).includes(filters.civType)) {
        return false;
      }
      if (q && !civ.nameZh.includes(search.trim()) && !civ.nameEn.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    // 已到訪的文明優先排到前面，同一組內維持原本順序
    return [...result].sort(
      (a, b) => Number(!visited.has(a.nameEn)) - Number(!visited.has(b.nameEn)),
    );
  }, [civs, filters, visited, search]);

  const activeFilterCount =
    (filters.continent ? 1 : 0) + (filters.civType ? 1 : 0) + (search.trim() ? 1 : 0);

  const handleRandomExplore = () => {
    const pool = filteredCivs.length > 0 ? filteredCivs : civs;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/civs/${slugify(pick.nameEn)}`);
  };

  const clearFilters = () => {
    setFilters({ continent: "", civType: "" });
    setSearch("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      {/* 漸層橫幅＋浮動膠囊導覽列：取代原本的固定側欄，品牌識別／總覽切換／搜尋篩選／
          已到訪／後台管理全部整合進標題列 */}
      <div className="shrink-0 bg-gradient-to-r from-gold-light via-gold-dark to-brown px-4 py-3 sm:px-6">
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-white px-4 py-2.5 shadow-lg sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark text-sm text-white shadow-inner"
            >
              ⛩
            </span>
            <span className="font-serif-tc text-base font-black text-brown">世界奇觀</span>
          </Link>

          {/* 文明總覽／修道院總覽：桌機在標題列同一行 */}
          <div className="hidden items-center gap-5 md:flex">
            <button
              type="button"
              onClick={() => setView("civs")}
              className={`text-sm font-bold transition-colors ${
                view === "civs" ? "text-gold-dark" : "text-brown-soft hover:text-brown"
              }`}
            >
              文明總覽
            </button>
            <button
              type="button"
              onClick={() => setView("monasteries")}
              className={`text-sm font-bold transition-colors ${
                view === "monasteries" ? "text-gold-dark" : "text-brown-soft hover:text-brown"
              }`}
            >
              修道院總覽
            </button>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {view === "civs" && (
              <IconTooltip label="搜尋與篩選">
                <button
                  type="button"
                  onClick={() => setPanelOpen((v) => !v)}
                  aria-expanded={panelOpen}
                  aria-label="搜尋與篩選"
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-100 active:scale-95 ${
                    panelOpen
                      ? "border-gold-dark bg-gold-dark text-white active:opacity-80"
                      : "border-border-gold text-brown-soft hover:border-gold-dark hover:text-brown active:bg-parchment-panel"
                  }`}
                >
                  <SearchIcon className="h-4 w-4" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brown text-[9px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </IconTooltip>
            )}

            <span className="hidden whitespace-nowrap text-xs font-bold text-brown-soft sm:inline">
              已到訪 {visited.size}/{civs.length}
            </span>

            <button
              type="button"
              onClick={handleRandomExplore}
              className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-gold-dark px-3.5 text-xs font-bold text-white shadow-sm transition-colors duration-100 hover:bg-brown active:scale-95 active:opacity-80"
            >
              <span aria-hidden>🎲</span>
              <span className="hidden sm:inline">隨機探索</span>
            </button>

            {process.env.NODE_ENV === "development" && (
              <IconTooltip label="後台管理">
                <Link
                  href="/admin/upload"
                  aria-label="後台管理"
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-border-gold text-brown-soft/60 transition-colors hover:text-brown md:flex"
                >
                  ⚙
                </Link>
              </IconTooltip>
            )}
          </div>

          {/* 文明總覽／修道院總覽：手機版摺到標題列下方一整排 */}
          <div className="flex w-full items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setView("civs")}
              className={`min-h-11 flex-1 rounded-full text-xs font-bold transition-colors duration-100 active:scale-[0.98] ${
                view === "civs" ? "bg-gold-dark text-white active:opacity-80" : "bg-parchment-panel text-brown-soft active:bg-border-gold/40"
              }`}
            >
              文明總覽
            </button>
            <button
              type="button"
              onClick={() => setView("monasteries")}
              className={`min-h-11 flex-1 rounded-full text-xs font-bold transition-colors duration-100 active:scale-[0.98] ${
                view === "monasteries"
                  ? "bg-gold-dark text-white active:opacity-80"
                  : "bg-parchment-panel text-brown-soft active:bg-border-gold/40"
              }`}
            >
              修道院總覽
            </button>
          </div>
        </div>

        {/* 搜尋與篩選展開面板：點標題列的搜尋圖示才出現，收合時不佔版面 */}
        {panelOpen && view === "civs" && (
          <div className="mt-2 flex w-full flex-wrap items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-md">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-border-gold bg-parchment-panel px-3 py-2">
              <SearchIcon className="h-4 w-4 shrink-0 text-gold-dark" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜尋文明名稱、英文名……"
                className="w-full bg-transparent text-sm text-brown-soft outline-none placeholder:text-brown-soft/60"
              />
            </div>

            <select
              value={filters.continent}
              onChange={(e) =>
                setFilters((f) => ({ ...f, continent: e.target.value as Continent | "" }))
              }
              className="rounded-lg border border-border-gold bg-parchment-panel px-2.5 py-2 text-xs text-brown-soft sm:text-sm"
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
              onChange={(e) => setFilters((f) => ({ ...f, civType: e.target.value }))}
              className="rounded-lg border border-border-gold bg-parchment-panel px-2.5 py-2 text-xs text-brown-soft sm:text-sm"
            >
              <option value="">文明分類</option>
              {civTypeOptions.map((civType) => (
                <option key={civType} value={civType}>
                  {civType}
                </option>
              ))}
            </select>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-gold bg-gold-dark text-white transition-colors duration-100 hover:bg-brown active:scale-95 active:opacity-80"
                aria-label="清除篩選"
              >
                ↺
              </button>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 px-4 pb-2 pt-6 text-center sm:px-8">
        <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
          {view === "civs" ? "文明總覽" : "修道院總覽"}
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          {view === "civs"
            ? `AoE II World Wonders · 共 ${filteredCivs.length}/${civs.length} 個文明`
            : `AoE II Monastery Architecture Sets · 共 ${monasteryGroups.length} 種風格`}
        </p>
      </div>

      <main className="flex-1 px-4 pb-12 pt-4 sm:px-6">
        {view === "civs" ? (
          filteredCivs.length === 0 ? (
            <p className="py-16 text-center text-sm text-brown-soft">
              沒有符合條件的文明
            </p>
          ) : (
            /* 網格改為：手機 2 欄 -> lg 3 欄 -> xl 4 欄 -> 2xl 5 欄 */
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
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
            {/* 修道院總覽改成清單：共用風格／限定風格套用同一個列表容器＋同一套列樣式
                （MonasteryRow），列與列之間只用分隔線區分，不再是兩套版面邏輯（一致性與
                標準）；桌機寬螢幕用雙欄流式排列（CSS columns）取代單欄長列表，縮短版面
                高度，但讀起來仍是「一份清單依序往下讀」，不是排成棋盤格的卡片
                （米勒定律／設計美觀與極簡）。 */}
            <section>
              <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                <h2 className="font-serif-tc text-xl font-black text-brown">共用建築風格</h2>
                <span className="shrink-0 text-xs text-brown-soft">依共用文明數量排序</span>
              </div>
              <div className="rounded-2xl border border-border-gold bg-white px-5 lg:columns-2 lg:gap-x-9">
                {sharedMonasteryGroups.map((group) => (
                  <div key={group.id} className="break-inside-avoid">
                    <MonasteryRow group={group} />
                  </div>
                ))}
              </div>
            </section>

            {exclusiveMonasteryGroups.length > 0 && (
              <section>
                <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                  <h2 className="font-serif-tc text-xl font-black text-brown">文明限定建築</h2>
                  <span className="shrink-0 text-xs text-brown-soft">全遊戲僅此一家</span>
                </div>
                <div className="rounded-2xl border border-border-gold bg-white px-5 lg:columns-2 lg:gap-x-9">
                  {exclusiveMonasteryGroups.map((group) => (
                    <div key={group.id} className="break-inside-avoid">
                      <MonasteryRow group={group} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
