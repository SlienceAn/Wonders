"use client";

import type { MouseEvent } from "react";
import { toggleVisited, useIsVisited } from "@/lib/visited";

type Props = {
  nameEn: string;
  variant?: "card" | "toolbar";
};

function FootprintIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 26" fill="currentColor" className={className} aria-hidden>
      {/* 左腳（較低） */}
      <ellipse cx="8.5" cy="18" rx="4.3" ry="6.5" />
      <circle cx="5.5" cy="10.8" r="1.3" />
      <circle cx="7.6" cy="9" r="1.4" />
      <circle cx="9.8" cy="8.8" r="1.4" />
      <circle cx="11.7" cy="10.1" r="1.2" />
      {/* 右腳（較高，錯開） */}
      <ellipse cx="19.5" cy="11" rx="4.3" ry="6.5" />
      <circle cx="16.5" cy="3.8" r="1.3" />
      <circle cx="18.6" cy="2" r="1.4" />
      <circle cx="20.8" cy="1.8" r="1.4" />
      <circle cx="22.7" cy="3.1" r="1.2" />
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
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={visited}
        aria-label={label}
        title={visited ? "已到訪" : "標記已到訪"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-md transition-all duration-300 ease-out ${
          visited
            ? "border-gold-dark bg-gold-dark text-white"
            : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-brown"
        }`}
      >
        <FootprintIcon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={visited}
      aria-label={label}
      className={`absolute bottom-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-300 ease-out ${
        visited
          ? "border-gold-dark bg-gold-dark text-white shadow-md"
          : "border-dashed border-border-gold/70 bg-white/50 text-brown-soft/50 hover:border-gold-dark hover:text-brown-soft group-hover:border-white/50 group-hover:text-white/60"
      }`}
    >
      <FootprintIcon className="h-5 w-5" />
    </button>
  );
}
