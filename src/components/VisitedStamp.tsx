"use client";

import type { MouseEvent } from "react";
import { toggleVisited, useIsVisited } from "@/lib/visited";
import IconTooltip from "@/components/IconTooltip";

type Props = {
  nameEn: string;
  variant?: "card" | "toolbar";
};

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

export default function VisitedStamp({ nameEn, variant = "card" }: Props) {
  const visited = useIsVisited(nameEn);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleVisited(nameEn);
  };

  const label = visited ? "取消標記已到訪" : "標記已到訪";

  if (variant === "toolbar") {
    return (
      <IconTooltip label={visited ? "已到訪" : "標記已到訪"}>
        <button
          type="button"
          onClick={handleClick}
          aria-pressed={visited}
          aria-label={label}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-md transition-all duration-300 ease-out active:scale-90 active:duration-75 ${
            visited
              ? "border-gold-dark bg-gold-dark text-white active:opacity-80"
              : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-brown active:bg-parchment-panel"
          }`}
        >
          <FlagIcon className="h-4 w-4" />
        </button>
      </IconTooltip>
    );
  }

  if (!visited) return null;

  // 懸出圖片下緣的印章絲帶：旋轉 -8° 保留遊戲感，位置故意讓底邊超出圖片區塊，
  // 疊在下方卡片body的留白上，像真的蓋了一個章，不是貼在圖片裡面的一顆按鈕
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={visited}
      aria-label={label}
      className="absolute bottom-[-10px] right-2 z-20 flex -rotate-[8deg] items-center gap-1 rounded-md bg-gold-dark px-2.5 py-1 font-sans-tc text-[11px] font-bold text-white shadow-md transition-transform duration-300 ease-out active:scale-90 active:duration-75"
    >
      <FlagIcon className="h-[11px] w-[11px]" />
      已到訪
    </button>
  );
}
