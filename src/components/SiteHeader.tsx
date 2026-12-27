"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import VisitedProgress from "@/components/VisitedProgress";
import IconTooltip from "@/components/IconTooltip";
import { useVisitedSet } from "@/lib/visited";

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

// 全站共用頂欄（薄棕底 parchment-header）：首頁與文明詳細頁都用同一條，不是各畫各的——
// 讀者從首頁點進文明詳細頁，頂欄品牌／導覽／搜尋／已到訪進度的位置完全不變，只有
// 下面的內容區跟著換，維持「同一個網站」的視覺連續性（原本詳細頁自己另外畫一條完全
// 不同風格的標題列，跟首頁像兩個不同網站）。
//
// 搜尋框兩種模式：首頁把 search 這組 props 傳進來，搜尋即時反映在首頁自己的篩選狀態
// （控制元件）；詳細頁不傳，搜尋框退回非受控、按 Enter 直接導去首頁帶 ?q= 查詢。
// 已到訪進度同理：onToggleUnvisited 有傳就地切換（首頁），沒傳就是純連結去首頁的
// 「只看未到訪」篩選。已到訪數量自己讀 localStorage（useVisitedSet），不當 props
// 傳入——這樣文明詳細頁的 layout.tsx（伺服器元件）也能直接掛這顆頂欄，不用自己
// 先讀到已到訪狀態才能渲染。
export default function SiteHeader({
  totalCount,
  search,
  onToggleUnvisited,
}: {
  totalCount: number;
  search?: {
    value: string;
    onChange: (value: string) => void;
  };
  onToggleUnvisited?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const visited = useVisitedSet();
  const [uncontrolledSearch, setUncontrolledSearch] = useState("");
  const isHome = pathname === "/";

  function handleUncontrolledSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = uncontrolledSearch.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  return (
    <div className="shrink-0 bg-parchment-header">
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/" className="flex items-center" aria-label="回首頁">
            <Image
              src="/icons/icon_192.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-full"
            />
          </Link>
          <span className="hidden font-sans-tc text-sm font-black text-brown sm:inline">
            世界奇觀
            <span className="ml-1 text-[11px] font-medium text-brown-soft">WONDERS</span>
          </span>
        </div>

        <nav aria-label="總覽切換" className="flex min-w-0 items-center gap-1">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className={`flex min-h-8 items-center whitespace-nowrap rounded-lg px-3 font-sans-tc text-xs font-bold transition-colors duration-100 sm:text-[13px] ${
              isHome ? "bg-gold-dark text-white" : "text-brown-soft hover:text-brown"
            }`}
          >
            文明總覽
          </Link>
          <Link
            href="/monasteries"
            className="flex min-h-8 items-center whitespace-nowrap rounded-lg px-3 font-sans-tc text-xs font-bold text-brown-soft transition-colors duration-100 hover:text-brown active:scale-95 sm:text-[13px]"
          >
            修道院
          </Link>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          {search ? (
            <div className="hidden h-9 items-center gap-1.5 rounded-lg border border-border-gold bg-white px-3 shadow-sm sm:flex sm:w-[190px]">
              <SearchIcon className="h-3.5 w-3.5 shrink-0 text-brown-soft" />
              <input
                type="text"
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
                placeholder="搜尋文明、奇觀…"
                className="w-full bg-transparent text-xs text-brown-soft outline-none placeholder:text-brown-soft/60"
              />
            </div>
          ) : (
            <form
              onSubmit={handleUncontrolledSubmit}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-border-gold bg-white px-3 shadow-sm sm:flex sm:w-[190px]"
            >
              <SearchIcon className="h-3.5 w-3.5 shrink-0 text-brown-soft" />
              <input
                type="text"
                value={uncontrolledSearch}
                onChange={(e) => setUncontrolledSearch(e.target.value)}
                placeholder="搜尋文明、奇觀…"
                className="w-full bg-transparent text-xs text-brown-soft outline-none placeholder:text-brown-soft/60"
              />
            </form>
          )}

          {onToggleUnvisited ? (
            <button
              type="button"
              onClick={onToggleUnvisited}
              aria-label="只看未到訪的文明"
              className="flex shrink-0 items-center gap-1.5 rounded-full px-1.5 py-1 transition-colors hover:bg-black/5 active:scale-95"
            >
              <VisitedProgress visited={visited.size} total={totalCount} tone="light" />
              <span className="hidden font-sans-tc text-xs font-bold text-brown sm:inline">
                已到訪 {visited.size} / {totalCount}
              </span>
            </button>
          ) : (
            <Link
              href="/?visited=1"
              aria-label="只看未到訪的文明"
              className="flex shrink-0 items-center gap-1.5 rounded-full px-1.5 py-1 transition-colors hover:bg-black/5 active:scale-95"
            >
              <VisitedProgress visited={visited.size} total={totalCount} tone="light" />
              <span className="hidden font-sans-tc text-xs font-bold text-brown sm:inline">
                已到訪 {visited.size} / {totalCount}
              </span>
            </Link>
          )}

          {process.env.NODE_ENV === "development" && (
            <IconTooltip label="後台管理">
              <Link
                href="/admin"
                aria-label="後台管理"
                className="hidden h-8 w-8 items-center justify-center rounded-full text-brown-soft/70 transition-colors hover:text-brown md:flex"
              >
                <AdminIcon className="h-4 w-4" />
              </Link>
            </IconTooltip>
          )}
        </div>
      </div>
    </div>
  );
}
