"use client";

import { useState } from "react";

export default function MobileFilterAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border-gold bg-parchment-panel md:hidden">
      <div className="flex h-[50px] items-center justify-between px-4">
        <span className="flex items-center gap-1.5 text-sm font-bold text-brown">
          <span aria-hidden>⛩</span> 世界奇觀{" "}
          <span className="font-normal text-brown-soft">(59)</span>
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
            defaultValue="美洲"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option>美洲</option>
            <option>歐洲</option>
            <option>亞洲</option>
            <option>非洲</option>
          </select>

          <select
            defaultValue=""
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option value="" disabled>
              國家
            </option>
          </select>

          <select
            defaultValue="世界100大文化奇景"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          >
            <option>海軍文明</option>
          </select>

          <input
            type="text"
            placeholder="關鍵字搜尋"
            className="w-full rounded border border-border-gold bg-white px-2.5 py-1.5 text-xs text-brown-soft"
          />

          <button className="col-span-2 rounded bg-gold-dark py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brown">
            🔍 搜尋
          </button>
        </div>
      </div>
    </div>
  );
}
