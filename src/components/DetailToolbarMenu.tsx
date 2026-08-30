"use client";

import { useEffect, useRef, useState } from "react";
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

function FootprintIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <ellipse cx="12" cy="15.5" rx="5.2" ry="7" />
      <circle cx="7.2" cy="5.4" r="1.7" />
      <circle cx="10.6" cy="3.2" r="1.8" />
      <circle cx="14.1" cy="3" r="1.8" />
      <circle cx="17.2" cy="4.6" r="1.6" />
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

// 詳細頁標題列的漢堡選單，收合「標記已到訪」與「跟團旅遊」兩個項目
export default function DetailToolbarMenu({ nameEn }: { nameEn: string }) {
  const [open, setOpen] = useState(false);
  const visited = useIsVisited(nameEn);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative flex items-center border-l border-border-gold pl-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="更多選項"
        className={`flex h-9 w-9 items-center justify-center rounded-lg border shadow-md transition-colors ${
          open
            ? "border-gold-dark bg-gold-dark text-white"
            : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-brown"
        }`}
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="h-4 w-4"
          aria-hidden
        >
          <path d="M3 6h14M3 10h14M3 14h14" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-20 w-56 rounded-lg border border-border-gold bg-white p-1.5 shadow-lg">
          <Link
            href="/"
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-semibold text-brown transition-colors hover:bg-parchment-panel"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border-gold bg-white text-brown-soft">
              <HomeIcon className="h-3.5 w-3.5" />
            </span>
            回首頁
          </Link>

          <button
            type="button"
            onClick={() => {
              toggleVisited(nameEn);
            }}
            className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-semibold transition-colors hover:bg-parchment-panel ${
              visited ? "text-brown" : "text-brown"
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                visited
                  ? "border-gold-dark bg-gold-dark text-white"
                  : "border-border-gold bg-white text-brown-soft"
              }`}
            >
              <FootprintIcon className="h-3.5 w-3.5" />
            </span>
            {visited ? "取消標記已到訪" : "標記已到訪"}
          </button>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center gap-2.5 rounded-md px-2.5 py-2 text-left opacity-50"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border-gold bg-white text-brown-soft">
              <TourIcon className="h-3.5 w-3.5" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-brown">跟團旅遊</span>
              <span className="text-[10px] text-brown-soft">即將推出</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
