"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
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
  castleSrc: string | null;
  wonderName: string | null;
  isChronicles?: boolean;
};

type SortOption = "name" | "region" | "visited";
const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name", label: "名稱" },
  { value: "region", label: "地區" },
  { value: "visited", label: "已到訪優先" },
];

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

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M5 5l10 10M15 5L5 15" />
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

// 搜尋／篩選／排序狀態全部進 URL（?q=&region=&type=&sort=&visited=），用 router.replace
// 更新（不推 history，打字不污染返回鍵）——分享連結能帶著篩選狀態，重新整理也不會
// 把篩選條件清空（原則二）。search 輸入框本身維持純 client state 即時反應畫面，
// 但 150ms 後才把值同步進 URL，避免每敲一個字就 replace 一次網址。
export default function HomeContent({ civs }: { civs: CivWithAssets[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQ = searchParams.get("q") ?? "";
  const urlRegion = (searchParams.get("region") as Continent | null) ?? "";
  const urlType = searchParams.get("type") ?? "";
  const urlSort = (searchParams.get("sort") as SortOption | null) ?? "name";
  const onlyUnvisited = searchParams.get("visited") === "1";

  // 搜尋框本身用獨立 state：輸入當下要立刻反應在畫面上（不能等 URL 同步那 150ms），
  // 但網址列的更新要 debounce，避免每個字都 replace 一次。瀏覽器返回/前進讓 urlQ
  // 外部改變時，用「render 期間比對＋setState」模式同步輸入框（不用 useEffect，
  // 下一輪 render 就已經是新值，不會多閃一次舊字）
  const [searchInput, setSearchInput] = useState(urlQ);
  const [trackedUrlQ, setTrackedUrlQ] = useState(urlQ);
  if (urlQ !== trackedUrlQ) {
    setTrackedUrlQ(urlQ);
    setSearchInput(urlQ);
  }
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function updateParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateParams({ q: value.trim() || null });
    }, 150);
  }

  const civTypeOptions = useMemo(
    () =>
      Array.from(new Set(civs.flatMap((c) => getCivTypeTags(c.civType)))).sort(
        (a, b) => a.localeCompare(b, "zh-Hant"),
      ),
    [civs],
  );

  const visited = useVisitedSet();

  const filteredCivs = useMemo(() => {
    const q = urlQ.trim().toLowerCase();
    const result = civs.filter((civ) => {
      if (urlRegion && getCivContinent(civ.region) !== urlRegion) {
        return false;
      }
      if (urlType && !getCivTypeTags(civ.civType).includes(urlType)) {
        return false;
      }
      if (onlyUnvisited && visited.has(civ.nameEn)) {
        return false;
      }
      if (
        q &&
        !civ.nameZh.includes(urlQ.trim()) &&
        !civ.nameEn.toLowerCase().includes(q) &&
        !civ.region.includes(urlQ.trim()) &&
        !(civ.wonderName && civ.wonderName.includes(urlQ.trim()))
      ) {
        return false;
      }
      return true;
    });
    const sorted = [...result];
    if (urlSort === "visited") {
      sorted.sort((a, b) => Number(!visited.has(a.nameEn)) - Number(!visited.has(b.nameEn)));
    } else if (urlSort === "region") {
      sorted.sort((a, b) => a.region.localeCompare(b.region, "zh-Hant"));
    } else {
      sorted.sort((a, b) => a.nameZh.localeCompare(b.nameZh, "zh-Hant"));
    }
    return sorted;
  }, [civs, urlRegion, urlType, urlSort, onlyUnvisited, visited, urlQ]);

  const activeFilterCount =
    (urlRegion ? 1 : 0) + (urlType ? 1 : 0) + (urlQ.trim() ? 1 : 0) + (onlyUnvisited ? 1 : 0);

  const handleRandomExplore = () => {
    const pool = filteredCivs.length > 0 ? filteredCivs : civs;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/civs/${slugify(pick.nameEn)}`);
  };

  const clearFilters = () => {
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      {/* 單一平面的標題列：品牌／導覽／工具直接畫在漸層橫條上，跟下面內容只靠一道淡陰影分隔 */}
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
            <span className="hidden font-sans-tc text-lg font-black text-white sm:inline">
              世界奇觀
            </span>
          </Link>

          <nav
            aria-label="總覽切換"
            className="flex min-w-[110px] flex-1 items-center rounded-full bg-white/20 p-[3px] sm:flex-none"
          >
            <span
              aria-current="page"
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-full bg-white px-3 font-sans-tc text-xs font-bold text-gold-dark sm:min-h-11 sm:flex-none sm:px-6 sm:text-sm"
            >
              <span className="truncate sm:hidden">文明</span>
              <span className="hidden truncate sm:inline">文明總覽</span>
            </span>
            <Link
              href="/monasteries/random"
              prefetch={false}
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-full px-3 font-sans-tc text-xs font-bold text-white/80 transition-colors duration-100 hover:text-white active:scale-95 sm:min-h-11 sm:flex-none sm:px-6 sm:text-sm"
            >
              <span className="truncate sm:hidden">修道院</span>
              <span className="hidden truncate sm:inline">修道院總覽</span>
            </Link>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => updateParams({ visited: onlyUnvisited ? null : "1" })}
              aria-pressed={onlyUnvisited}
              aria-label="只看未到訪的文明"
              className="rounded-full transition-opacity hover:opacity-80 active:scale-95"
            >
              <VisitedProgress visited={visited.size} total={civs.length} />
            </button>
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

        {/* 搜尋列常駐（原則三）：不用再點放大鏡才知道能搜尋，捲到第 N 張卡片仍能改篩選 */}
        <div className="mt-2 flex w-full flex-wrap items-center gap-2">
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-white/0 bg-white px-3 py-2 shadow-sm sm:max-w-[320px] lg:max-w-[420px]">
            <SearchIcon className="h-4 w-4 shrink-0 text-gold-dark" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="搜尋文明、奇觀、獨特單位……"
              className="w-full bg-transparent text-sm text-brown-soft outline-none placeholder:text-brown-soft/60"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="清除搜尋文字"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-brown-soft/60 hover:bg-parchment-panel hover:text-brown-soft"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            )}
          </div>

          <select
            value={urlType}
            onChange={(e) => updateParams({ type: e.target.value || null })}
            className="rounded-lg border border-border-gold bg-white px-2.5 py-2 text-xs text-brown-soft shadow-sm sm:text-sm"
            aria-label="文明分類篩選"
          >
            <option value="">分類：全部</option>
            {civTypeOptions.map((civType) => (
              <option key={civType} value={civType}>
                {civType}
              </option>
            ))}
          </select>

          <select
            value={urlSort}
            onChange={(e) => updateParams({ sort: e.target.value === "name" ? null : e.target.value })}
            className="rounded-lg border border-border-gold bg-white px-2.5 py-2 text-xs text-brown-soft shadow-sm sm:text-sm"
            aria-label="排序方式"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                排序：{opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 地區 pill 列＋只看未到訪＋結果計數：單選地區，active 金底；與分類下拉分工
            （原則三：選項少用 pill 攤開，選項多用下拉） */}
        <div className="mt-2 flex w-full flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ region: null })}
            className={`flex h-8 shrink-0 items-center rounded-full px-3 font-sans-tc text-xs font-bold transition-colors duration-100 active:scale-95 ${
              !urlRegion ? "bg-white text-gold-dark" : "bg-white/20 text-white/90 hover:bg-white/30"
            }`}
          >
            全部
          </button>
          {CONTINENTS.map((continent) => (
            <button
              key={continent}
              type="button"
              onClick={() => updateParams({ region: urlRegion === continent ? null : continent })}
              className={`flex h-8 shrink-0 items-center rounded-full px-3 font-sans-tc text-xs font-bold transition-colors duration-100 active:scale-95 ${
                urlRegion === continent
                  ? "bg-white text-gold-dark"
                  : "bg-white/20 text-white/90 hover:bg-white/30"
              }`}
            >
              {continent}
            </button>
          ))}

          <label className="ml-1 flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/20 px-3 font-sans-tc text-xs font-bold text-white/90 transition-colors duration-100 hover:bg-white/30">
            <input
              type="checkbox"
              checked={onlyUnvisited}
              onChange={(e) => updateParams({ visited: e.target.checked ? "1" : null })}
              className="h-3.5 w-3.5 shrink-0 accent-white"
            />
            只看未到訪
          </label>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-white px-3 font-sans-tc text-xs font-bold text-gold-dark shadow-sm transition-colors duration-100 hover:bg-parchment-panel active:scale-95"
            >
              <CloseIcon className="h-3 w-3" />
              清除篩選
            </button>
          )}

          <span className="ml-auto shrink-0 font-sans-tc text-xs font-bold text-white/85">
            結果：{filteredCivs.length} 個文明
          </span>
        </div>
      </div>

      <div className="mx-auto w-full shrink-0 px-4 pb-2 pt-6 text-center sm:px-8 2xl:max-w-[1200px]">
        <h1 className="font-sans-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
          文明總覽
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          AoE II World Wonders · 59 個文明的奇觀、城堡與遊戲資訊
        </p>
      </div>

      <main className="mx-auto w-full flex-1 px-4 pb-12 pt-4 sm:px-6 2xl:max-w-[1200px]">
        {filteredCivs.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-brown-soft">
              找不到符合「{urlQ.trim()}」的文明
            </p>
            <p className="max-w-xs text-xs text-brown-soft/80">
              試試文明名、奇觀名或獨特單位名，例如「衣索」「東大寺」「Shotel」
            </p>
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-border-gold bg-white px-4 py-2 text-xs font-bold text-brown-soft transition-colors hover:border-gold-dark hover:text-brown"
              >
                清除搜尋與篩選
              </button>
              <button
                type="button"
                onClick={handleRandomExplore}
                className="rounded-full bg-gold-dark px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brown"
              >
                隨機看一個
              </button>
            </div>
          </div>
        ) : (
          /* 網格改為：手機 2 欄 -> sm 3 欄 -> lg 3 欄（解筆電斷裂）-> xl 4 欄，容器封頂 1200px */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCivs.map((civ, index) => (
              <CivCard
                key={civ.nameEn}
                href={`/civs/${slugify(civ.nameEn)}`}
                iconSrc={civ.iconSrc}
                icon={civ.icon}
                castleSrc={civ.castleSrc}
                nameZh={civ.nameZh}
                nameEn={civ.nameEn}
                civType={civ.civType}
                region={civ.region}
                wonderName={civ.wonderName}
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
