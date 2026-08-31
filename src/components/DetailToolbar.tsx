"use client";

import Link from "next/link";
import { toggleVisited, useIsVisited } from "@/lib/visited";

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

function TourIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 9a3 3 0 100-6 3 3 0 000 6zM6 8a2 2 0 11-4 0 2 2 0 014 0zM1.49 15.326a.78.78 0 01-.358-.442 3 3 0 014.308-3.516 6.484 6.484 0 00-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 01-2.07-.655zM16.44 15.98a4.97 4.97 0 002.07-.654.78.78 0 00.357-.442 3 3 0 00-4.308-3.517 6.484 6.484 0 011.907 3.96 2.32 2.32 0 01-.026.653zM18 8a2 2 0 11-4 0 2 2 0 014 0zM5.304 16.19a.844.844 0 01-.277-.71 5 5 0 019.947 0 .843.843 0 01-.277.71A6.975 6.975 0 0110 18a6.974 6.974 0 01-4.696-1.81z" />
    </svg>
  );
}

// 桌機詳細頁標題列右側工具列，依重要性分層：
// 回首頁是唯一離開瀏覽動線的出口，維持實心按鈕最好認；
// 標記已到訪是狀態開關、跟團旅遊還沒開放，兩者收成次要的小圖示，用顏色深淺表示狀態、用滑鼠提示文字說明
export default function DetailToolbar({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <div className="flex items-center gap-3.5">
      <Link
        href="/"
        className="flex items-center gap-1.5 rounded-full bg-gold-dark px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brown"
      >
        <HomeIcon className="h-4 w-4 shrink-0" />
        回首頁
      </Link>

      <div className="flex items-center gap-1 border-l border-border-gold pl-3">
        <button
          type="button"
          onClick={() => toggleVisited(nameEn)}
          aria-pressed={visited}
          title={visited ? "已標記到訪" : "標記已到訪"}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            visited
              ? "bg-gold-dark text-white"
              : "text-gold-dark hover:border hover:border-border-gold hover:bg-parchment-panel"
          }`}
        >
          <FlagIcon className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled
          title="跟團旅遊，即將推出"
          className="relative flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full text-brown-soft opacity-40"
        >
          <TourIcon className="h-4 w-4" />
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-border-gold bg-parchment-panel text-[7px] font-bold text-gold-dark">
            ‥
          </span>
        </button>
      </div>
    </div>
  );
}
