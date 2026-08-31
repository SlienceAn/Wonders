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

// 桌機詳細頁標題列右側工具列：直接排出「回首頁／標記已到訪／跟團旅遊」三顆按鈕，
// 取代原本藏在漢堡選單裡的做法（使用者反映回首頁不明顯，藏在選單裡不容易發現）
export default function DetailToolbar({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/"
        className="flex items-center gap-1.5 rounded-lg border border-border-gold bg-white px-3 py-2 text-sm font-semibold text-brown-soft shadow-sm transition-colors hover:border-gold-dark hover:text-brown"
      >
        <HomeIcon className="h-4 w-4 shrink-0" />
        回首頁
      </Link>

      <button
        type="button"
        onClick={() => toggleVisited(nameEn)}
        aria-pressed={visited}
        className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold shadow-sm transition-colors ${
          visited
            ? "border-gold-dark bg-gold-dark text-white"
            : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-brown"
        }`}
      >
        <FlagIcon className="h-4 w-4 shrink-0" />
        {visited ? "已到訪" : "標記已到訪"}
      </button>

      <button
        type="button"
        disabled
        title="跟團旅遊，即將推出"
        className="flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-border-gold bg-white px-3 py-2 text-sm font-semibold text-brown-soft opacity-40 shadow-sm"
      >
        <TourIcon className="h-4 w-4 shrink-0" />
        跟團旅遊
      </button>
    </div>
  );
}
