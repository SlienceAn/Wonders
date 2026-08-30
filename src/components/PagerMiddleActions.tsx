"use client";

import Link from "next/link";
import { toggleVisited, useIsVisited } from "@/lib/visited";

function FlagIcon({ className }: { className?: string }) {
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
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <path d="M4 22V4" />
    </svg>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 9.5 10 3l7 6.5" />
      <path d="M5 8v8h10V8" />
    </svg>
  );
}

function TourIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 9a3 3 0 100-6 3 3 0 000 6zM6 8a2 2 0 11-4 0 2 2 0 014 0zM1.49 15.326a.78.78 0 01-.358-.442 3 3 0 014.308-3.516 6.484 6.484 0 00-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 01-2.07-.655zM16.44 15.98a4.97 4.97 0 002.07-.654.78.78 0 00.357-.442 3 3 0 00-4.308-3.517 6.484 6.484 0 011.907 3.96 2.32 2.32 0 01-.026.653zM18 8a2 2 0 11-4 0 2 2 0 014 0zM5.304 16.19a.844.844 0 01-.277-.71 5 5 0 019.947 0 .843.843 0 01-.277.71A6.975 6.975 0 0110 18a6.974 6.974 0 01-4.696-1.81z" />
    </svg>
  );
}

// 手機版底部固定列中間那格（60% 寬）：標記已到訪／回首頁／跟團旅遊三個小圖示，
// 取代原本收在標題列漢堡選單裡的項目，讓標題列右側空出來
export default function PagerMiddleActions({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <div className="flex w-[60%] shrink-0 items-stretch border-x border-border-gold">
      <button
        type="button"
        onClick={() => toggleVisited(nameEn)}
        aria-pressed={visited}
        aria-label={visited ? "取消標記已到訪" : "標記已到訪"}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 border-r border-border-gold py-2.5 transition-colors ${
          visited ? "bg-gold-dark text-white" : "text-gold-dark hover:bg-parchment-panel"
        }`}
      >
        <FlagIcon className="h-4 w-4" />
        <span className={`text-[9px] font-bold ${visited ? "text-white" : "text-brown-soft"}`}>
          已到訪
        </span>
      </button>

      <Link
        href="/"
        aria-label="回首頁"
        className="flex flex-1 flex-col items-center justify-center gap-0.5 border-r border-border-gold py-2.5 text-gold-dark transition-colors hover:bg-parchment-panel"
      >
        <HomeIcon className="h-4 w-4" />
        <span className="text-[9px] font-bold text-brown-soft">首頁</span>
      </Link>

      <button
        type="button"
        disabled
        aria-label="跟團旅遊，即將推出"
        className="flex flex-1 cursor-not-allowed flex-col items-center justify-center gap-0.5 py-2.5 text-gold-dark opacity-40"
      >
        <TourIcon className="h-4 w-4" />
        <span className="text-[9px] font-bold text-brown-soft">跟團</span>
      </button>
    </div>
  );
}
