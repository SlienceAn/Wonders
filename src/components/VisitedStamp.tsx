"use client";

import type { MouseEvent } from "react";
import { toggleVisited, useIsVisited } from "@/lib/visited";
import IconTooltip from "@/components/IconTooltip";

type Props = {
  nameEn: string;
  variant?: "card" | "toolbar";
  /** 疊加在 card 變體上的額外樣式（例如卡片版型想要的旋轉角度） */
  className?: string;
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

export default function VisitedStamp({ nameEn, variant = "card", className = "" }: Props) {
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

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={visited}
      aria-label={label}
      className={`absolute bottom-2 right-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-gold-dark bg-gold-dark text-white shadow-md transition-all duration-300 ease-out active:scale-90 active:opacity-80 active:duration-75 ${className}`}
    >
      <FlagIcon className="h-3.5 w-3.5" />
    </button>
  );
}
