"use client";

import type { MouseEvent } from "react";
import { toggleVisited, useIsVisited } from "@/lib/visited";
import IconTooltip from "@/components/IconTooltip";

type Props = {
  nameEn: string;
  variant?: "card" | "toolbar";
};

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
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-md transition-all duration-300 ease-out ${
            visited
              ? "border-gold-dark bg-gold-dark text-white"
              : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-brown"
          }`}
        >
          <FootprintIcon className="h-4 w-4" />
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
      className="absolute bottom-2 right-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-gold-dark bg-gold-dark text-white shadow-md transition-all duration-300 ease-out"
    >
      <FootprintIcon className="h-3.5 w-3.5" />
    </button>
  );
}
