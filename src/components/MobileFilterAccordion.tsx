"use client";

import { useState } from "react";
import { CONTINENTS, type Continent } from "@/lib/civMeta";
import type { CivWithAssets, FilterState } from "@/components/HomeContent";

type Props = {
  totalCount: number;
  resultCount: number;
  filters: FilterState;
  onFiltersChange: (updater: (f: FilterState) => FilterState) => void;
  civOptions: CivWithAssets[];
  civTypeOptions: string[];
};

export default function MobileFilterAccordion({
  totalCount,
  resultCount,
  filters,
  onFiltersChange,
  civOptions,
  civTypeOptions,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border-gold bg-parchment-panel md:hidden">
      <div className="flex h-[50px] items-center justify-between px-4">
        <span className="flex items-center gap-1.5 text-sm font-bold text-brown">
          <span aria-hidden>⛩</span> 世界奇觀{" "}
          <span className="font-normal text-brown-soft">
            ({resultCount}/{totalCount})
          </span>
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex items-center gap-1 text-sm font-medium text-brown-soft"
        >
          {open ? (
            <>✕ 收起 ▲</>
          ) : (
            <>
              <span aria-hidden>🔍</span> 篩選 ▼
            </>
          )}
        </button>
      </div>

      <div
        className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
          open ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="grid grid-cols-2 gap-2 px-4 pb-4 pt-1">
          <select
            value={filters.continent}
            onChange={(e) =>
              onFiltersChange((f) => ({
                ...f,
                continent: e.target.value as Continent | "",
              }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option value="">地區</option>
            {CONTINENTS.map((continent) => (
              <option key={continent} value={continent}>
                {continent}
              </option>
            ))}
          </select>

          <select
            value={filters.civName}
            onChange={(e) =>
              onFiltersChange((f) => ({ ...f, civName: e.target.value }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option value="">文明</option>
            {civOptions.map((civ) => (
              <option key={civ.nameEn} value={civ.nameEn}>
                {civ.nameZh}({civ.nameEn})
              </option>
            ))}
          </select>

          <select
            value={filters.civType}
            onChange={(e) =>
              onFiltersChange((f) => ({ ...f, civType: e.target.value }))
            }
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option value="">文明分類</option>
            {civTypeOptions.map((civType) => (
              <option key={civType} value={civType}>
                {civType}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={filters.keyword}
            onChange={(e) =>
              onFiltersChange((f) => ({ ...f, keyword: e.target.value }))
            }
            placeholder="關鍵字搜尋"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          />

          <button
            type="button"
            onClick={() =>
              onFiltersChange(() => ({
                continent: "",
                civName: "",
                civType: "",
                keyword: "",
              }))
            }
            className="col-span-2 rounded bg-gold-dark py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brown"
          >
            ↺ 清除篩選
          </button>
        </div>
      </div>
    </div>
  );
}
