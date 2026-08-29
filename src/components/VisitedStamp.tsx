"use client";

import { toggleVisited, useIsVisited } from "@/lib/visited";

export default function VisitedStamp({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleVisited(nameEn);
      }}
      aria-pressed={visited}
      aria-label={visited ? "取消標記已到訪" : "標記已到訪"}
      className={`absolute bottom-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg transition-all duration-300 ease-out ${
        visited
          ? "-rotate-12 border-gold-dark bg-gold-dark text-white shadow-md"
          : "border-dashed border-border-gold/70 bg-white/50 text-brown-soft/50 hover:border-gold-dark hover:text-brown-soft group-hover:border-white/50 group-hover:text-white/60"
      }`}
    >
      👣
    </button>
  );
}
