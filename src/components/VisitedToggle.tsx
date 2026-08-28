"use client";

import { toggleVisited, useIsVisited } from "@/lib/visited";

export default function VisitedToggle({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <button
      type="button"
      onClick={() => toggleVisited(nameEn)}
      aria-pressed={visited}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
        visited
          ? "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800"
          : "border-border-gold text-brown-soft hover:bg-parchment-panel"
      }`}
    >
      🐾 {visited ? "已到訪" : "標記已到訪"}
    </button>
  );
}
