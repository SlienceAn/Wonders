"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CivCard from "@/components/CivCard";
import MonasteryCard from "@/components/MonasteryCard";
import {
  CONTINENTS,
  getCivContinent,
  getCivTypeTags,
  slugify,
  type Continent,
} from "@/lib/civMeta";
import { useVisitedSet } from "@/lib/visited";
import IconTooltip from "@/components/IconTooltip";
import VisitedProgress from "@/components/VisitedProgress";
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

function DiceIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="3" width="14" height="14" rx="3.2" />
      <circle cx="7.2" cy="7.2" r="1.05" fill="currentColor" stroke="none" />
      <circle cx="12.8" cy="7.2" r="1.05" fill="currentColor" stroke="none" />
      <circle cx="12.8" cy="12.8" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CivTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 17V9l3-3 3 3v8M10 17V6l3-3 3 3v11" />
    </svg>
  );
}

function MonasteryTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M10 2.5 6 6h8l-4-3.5Z" />
      <path d="M6 6v9M14 6v9M4 15h12" />
      <path d="M8.5 15v-4a1.5 1.5 0 0 1 3 0v4" />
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
      {/* 漸層橫幅＋浮動膠囊導覽列：品牌識別／總覽切換／到訪進度／搜尋篩選／隨機探索
          整合在同一列。列內依性質分成三段，中間用分隔線隔開：品牌｜導覽 ⋯ 進度｜工具。
          主導覽改用 segmented control（跟文明詳細頁的「遊戲資訊／奇觀歷史」同一個元件語彙）：
          先前桌機是靠顏色分辨的純文字（實測只有 20px 高，低於專案自訂的 44×44 規則），
          手機卻是另起一行的填色膠囊——同一組導覽兩套語彙。統一之後手機也不必再多佔一行，
          標題列從 116px 降回單行。 */}
      <div className="shrink-0 bg-gradient-to-r from-gold-light via-gold-dark to-brown px-4 py-3 sm:px-6">
        <div className="flex w-full flex-wrap items-center gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-lg sm:gap-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="回首頁">
            <Image
              src="/icons/icon_192.png"
              alt=""
              width={34}
              height={34}
              className="h-[34px] w-[34px] shrink-0 rounded-lg"
            />
            <span className="hidden font-serif-tc text-base font-black text-brown sm:inline">
              世界奇觀
            </span>
          </Link>

          <div className="hidden h-6 w-px shrink-0 bg-border-gold sm:block" aria-hidden />

          {/* 手機用 flex-1 撐滿剩餘寬度，桌機收回自然寬度讓右側靠右 */}
          <div
            role="tablist"
            className="flex min-w-[120px] flex-1 items-center rounded-full border border-border-gold bg-parchment-panel p-[3px] md:flex-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "civs"}
              onClick={() => setView("civs")}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 min-h-11 rounded-full px-2.5 font-serif-tc text-xs font-bold transition-colors duration-100 active:scale-95 md:flex-none md:px-4 md:text-sm ${
                view === "civs"
                  ? "bg-gold-dark text-white active:opacity-80"
                  : "text-brown-soft hover:text-brown active:bg-white/60"
              }`}
            >
              <CivTabIcon className="hidden h-[13px] w-[13px] shrink-0 sm:block" />
              <span className="truncate sm:hidden">文明</span>
              <span className="hidden truncate sm:inline">文明總覽</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "monasteries"}
              onClick={() => setView("monasteries")}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 min-h-11 rounded-full px-2.5 font-serif-tc text-xs font-bold transition-colors duration-100 active:scale-95 md:flex-none md:px-4 md:text-sm ${
                view === "monasteries"
                  ? "bg-gold-dark text-white active:opacity-80"
                  : "text-brown-soft hover:text-brown active:bg-white/60"
              }`}
            >
              <MonasteryTabIcon className="hidden h-[13px] w-[13px] shrink-0 sm:block" />
              <span className="truncate sm:hidden">修道院</span>
              <span className="hidden truncate sm:inline">修道院總覽</span>
            </button>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <VisitedProgress visited={visited.size} total={civs.length} />

            <div className="hidden h-6 w-px shrink-0 bg-border-gold sm:block" aria-hidden />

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

            <button
              type="button"
              onClick={handleRandomExplore}
              aria-label="隨機探索"
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-gold-dark px-3 text-xs font-bold text-white shadow-sm transition-colors duration-100 hover:bg-brown active:scale-95 active:opacity-80 sm:px-3.5"
            >
              <DiceIcon className="h-[15px] w-[15px] shrink-0" />
              <span className="hidden sm:inline">隨機探索</span>
            </button>

            {process.env.NODE_ENV === "development" && (
              <IconTooltip label="後台管理">
                <Link
                  href="/admin/upload"
                  aria-label="後台管理"
                  className="hidden h-11 w-11 items-center justify-center rounded-full border border-border-gold text-brown-soft/60 transition-colors hover:border-gold-dark hover:text-brown md:flex"
                >
                  ⚙
                </Link>
              </IconTooltip>
            )}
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
          /* 內容欄寬三段設限，全部是為了把每行字數壓在舒適區（30–40 字，詳細頁是 30）：
             改成橫式卡之後寬度是拿去放文字的，不設限的話 1920px 螢幕一行會排到 56 個字。
             lg 以下卡片還是直式（圖在上），文字佔滿整張卡，所以上限壓到 680px；
             lg 起卡片轉成橫式，380px 給圖位、其餘給文字，放寬到 1040px；
             （用 max-lg: 而不是 lg:，因為自訂的 3xl 斷點在 CSS 裡排在 lg 之前，
             lg:max-w 會把 3xl:max-w 蓋掉，詳見 globals.css 的說明）
             3xl（1880px）以上才開兩欄——橫式卡要 380px 圖位加至少 30 字的文字欄，換算下來
             單張不能低於約 900px，太早分欄反而把文字欄擠成一行二十個字。 */
          <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-10 max-lg:max-w-[680px] 3xl:max-w-[2000px]">
            {/* 修道院總覽：共用風格／限定風格套用同一套卡片（MonasteryCard），只靠徽章
                文字分辨差異，不是兩套版面邏輯（一致性與標準）。
                容器原本用 CSS 多欄（lg:columns-2），但多欄只能貪婪地把項目往第一欄塞、
                無法回頭平衡——實測 1600px 下左欄 762px、右欄 678px，差 84px，而且說明
                加長後落差會等比放大。改用真 grid：同一列的卡片預設 stretch 自動等高，
                底部永遠齊平。 */}
            <section>
              <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                <h2 className="font-serif-tc text-xl font-black text-brown">共用建築風格</h2>
                <span className="shrink-0 text-xs text-brown-soft">依共用文明數量排序</span>
              </div>
              <div className="grid grid-cols-1 gap-4 3xl:grid-cols-2">
                {sharedMonasteryGroups.map((group) => (
                  <MonasteryCard key={group.id} group={group} />
                ))}
              </div>
            </section>

            {exclusiveMonasteryGroups.length > 0 && (
              <section>
                <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                  <h2 className="font-serif-tc text-xl font-black text-brown">文明限定建築</h2>
                  <span className="shrink-0 text-xs text-brown-soft">全遊戲僅此一家</span>
                </div>
                <div className="grid grid-cols-1 gap-4 3xl:grid-cols-2">
                  {exclusiveMonasteryGroups.map((group) => (
                    <MonasteryCard key={group.id} group={group} />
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
