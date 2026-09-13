"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CivCard from "@/components/CivCard";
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

export type CivWithAssets = {
  nameZh: string;
  nameEn: string;
  civType: string;
  region: string;
  icon: string;
  iconSrc: string | null;
  watermarkSrc: string | null;
  isChronicles?: boolean;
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

function AdminIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <line x1="3" y1="6" x2="17" y2="6" />
      <circle cx="8" cy="6" r="1.7" fill="currentColor" stroke="none" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <circle cx="13" cy="10" r="1.7" fill="currentColor" stroke="none" />
      <line x1="3" y1="14" x2="17" y2="14" />
      <circle cx="6" cy="14" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function HomeContent({ civs }: { civs: CivWithAssets[] }) {
  const router = useRouter();
  const [filters, setFilters] = useState<FilterState>({
    continent: "",
    civType: "",
  });
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);

  const civTypeOptions = useMemo(
    () =>
      Array.from(new Set(civs.flatMap((c) => getCivTypeTags(c.civType)))).sort(
        (a, b) => a.localeCompare(b, "zh-Hant"),
      ),
    [civs],
  );

  const visited = useVisitedSet();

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
      {/* 單一平面的標題列：拿掉「背景色帶裡面再浮一張白卡」的兩層結構，品牌／導覽／工具
          直接畫在漸層橫條上（改用白／淺色系配色），跟下面內容只靠一道淡陰影分隔。
          工具區只留兩種實色造型：導覽膠囊＋隨機探索（唯一的實心白色按鈕）；已到訪、
          搜尋、後台改成純圖示、無外框，靠間距分組不靠外框，減少同時競爭視覺的形狀數量。 */}
      <div className="shrink-0 bg-gradient-to-r from-gold via-gold-dark to-gold-dark px-4 py-2.5 shadow-md sm:px-6 sm:py-3">
        <div className="flex w-full items-center gap-2 sm:gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="回首頁">
            <Image
              src="/icons/icon_192.png"
              alt=""
              width={34}
              height={34}
              className="h-8 w-8 shrink-0 rounded-lg sm:h-9 sm:w-9"
            />
            <span className="hidden font-serif-tc text-lg font-black text-white sm:inline">
              世界奇觀
            </span>
          </Link>

          {/* 修道院從「同一頁的另一個分頁」變成獨立的一組頁面（隨機一篇文章），所以這裡
              不再是 tablist——tab 的語意是同一頁內互斥的面板，這兩顆現在一個是目前位置、
              一個是連到別處的導覽。手機用 flex-1 撐滿剩餘寬度，桌機收回自然寬度讓右側靠右 */}
          <nav
            aria-label="總覽切換"
            className="flex min-w-[110px] flex-1 items-center rounded-full bg-white/20 p-[3px] sm:flex-none"
          >
            <span
              aria-current="page"
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-full bg-white px-3 font-serif-tc text-xs font-bold text-gold-dark sm:min-h-11 sm:flex-none sm:px-6 sm:text-sm"
            >
              <span className="truncate sm:hidden">文明</span>
              <span className="hidden truncate sm:inline">文明總覽</span>
            </span>
            <Link
              href="/monasteries/random"
              prefetch={false}
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-full px-3 font-serif-tc text-xs font-bold text-white/80 transition-colors duration-100 hover:text-white active:scale-95 sm:min-h-11 sm:flex-none sm:px-6 sm:text-sm"
            >
              <span className="truncate sm:hidden">修道院</span>
              <span className="hidden truncate sm:inline">修道院總覽</span>
            </Link>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <VisitedProgress visited={visited.size} total={civs.length} />

            <IconTooltip label="搜尋與篩選">
              <button
                type="button"
                onClick={() => setPanelOpen((v) => !v)}
                aria-expanded={panelOpen}
                aria-label="搜尋與篩選"
                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-100 active:scale-95 sm:h-10 sm:w-10 ${
                  panelOpen
                    ? "bg-white text-gold-dark"
                    : "text-white/85 hover:text-white active:bg-white/15"
                }`}
              >
                <SearchIcon className="h-4 w-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-gold-dark">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </IconTooltip>
          </div>

          <button
            type="button"
            onClick={handleRandomExplore}
            aria-label="隨機探索"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-gold-dark shadow-sm transition-transform duration-100 hover:bg-parchment-panel active:scale-95 sm:h-11 sm:gap-2 sm:px-5 sm:text-sm"
          >
            <DiceIcon className="h-[15px] w-[15px] shrink-0" />
            <span className="hidden sm:inline">隨機探索</span>
          </button>

          {process.env.NODE_ENV === "development" && (
            <IconTooltip label="後台管理">
              <Link
                href="/admin"
                aria-label="後台管理"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-white/60 transition-colors hover:text-white md:flex"
              >
                <AdminIcon className="h-4 w-4" />
              </Link>
            </IconTooltip>
          )}
        </div>

        {/* 搜尋與篩選展開面板：點標題列的搜尋圖示才出現，收合時不佔版面 */}
        {panelOpen && (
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
          文明總覽
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          AoE II World Wonders · 共 {filteredCivs.length}/{civs.length} 個文明
        </p>
      </div>

      <main className="flex-1 px-4 pb-12 pt-4 sm:px-6">
        {filteredCivs.length === 0 ? (
          <p className="py-16 text-center text-sm text-brown-soft">沒有符合條件的文明</p>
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
                isChronicles={civ.isChronicles}
                priority={index === 0}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
