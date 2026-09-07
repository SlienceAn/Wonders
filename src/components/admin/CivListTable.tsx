"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export type CivListRow = {
  nameZh: string;
  nameEn: string;
  civType: string;
  iconSrc: string | null;
  overriddenCount: number;
  missingCastlePhoto: boolean;
  missingUniqueDetails: boolean;
};

type Filter = "all" | "overridden" | "castle" | "unique";

function WarnIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden>
      <path d="M10 3 2 17h16L10 3Z" />
      <path d="M10 8v4M10 14.2v.1" />
    </svg>
  );
}

// 列表頁：篩選膠囊一眼看出哪些文明還缺資料，不用逐筆點開才知道。
export default function CivListTable({ rows }: { rows: CivListRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const counts = useMemo(
    () => ({
      all: rows.length,
      overridden: rows.filter((r) => r.overriddenCount > 0).length,
      castle: rows.filter((r) => r.missingCastlePhoto).length,
      unique: rows.filter((r) => r.missingUniqueDetails).length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "overridden" && r.overriddenCount === 0) return false;
      if (filter === "castle" && !r.missingCastlePhoto) return false;
      if (filter === "unique" && !r.missingUniqueDetails) return false;
      if (query && !`${r.nameZh}${r.nameEn}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [rows, filter, q]);

  const fbtn = (key: Filter, label: string, count: number, warn = false) => (
    <button
      type="button"
      onClick={() => setFilter(key)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
        filter === key
          ? "border-[#d9c48f] bg-[#f3ecd9] text-[#7a5a1e]"
          : "border-[#dcd6c8] bg-white text-[#75705f] hover:bg-[#faf9f5]"
      }`}
    >
      {warn && count > 0 && <WarnIcon className="h-3 w-3 shrink-0 text-[#a5701f]" />}
      {label} {count}
    </button>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {fbtn("all", "全部", counts.all)}
        {fbtn("castle", "缺城堡原型照片", counts.castle, true)}
        {fbtn("unique", "缺獨有單位資料", counts.unique, true)}
        {fbtn("overridden", "已覆寫", counts.overridden)}
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜尋文明中英文名稱…"
          className="ml-auto w-[230px] rounded-lg border border-[#dcd6c8] bg-white px-3 py-2 text-[12.5px] text-[#332c1f] placeholder:text-[#a39d8a]"
        />
      </div>

      <table className="w-full overflow-hidden rounded-xl border border-[#dcd6c8] bg-white text-left text-[13px]">
        <thead>
          <tr className="bg-[#faf9f5] text-[11px] font-bold tracking-wide text-[#75705f]">
            <th className="border-b border-[#dcd6c8] px-3.5 py-2.5">文明</th>
            <th className="border-b border-[#dcd6c8] px-3.5 py-2.5">類型</th>
            <th className="border-b border-[#dcd6c8] px-3.5 py-2.5">狀態</th>
            <th className="border-b border-[#dcd6c8] px-3.5 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {filtered.map((r) => (
            <tr key={r.nameEn} className="hover:bg-[#faf7ef]">
              <td className="border-b border-[#eee8da] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="relative block h-7 w-7 shrink-0">
                    {r.iconSrc && <Image src={r.iconSrc} alt="" fill className="object-contain" sizes="28px" />}
                  </span>
                  <b className="text-[13.5px] font-bold">{r.nameZh}</b>
                  <span className="text-[11px] text-[#75705f]">{r.nameEn}</span>
                </div>
              </td>
              <td className="border-b border-[#eee8da] px-3.5 py-2.5">{r.civType}</td>
              <td className="border-b border-[#eee8da] px-3.5 py-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {r.overriddenCount > 0 && (
                    <span className="rounded-full bg-[#e6f2e9] px-1.5 py-0.5 text-[10.5px] font-bold text-[#3f8a5c]">
                      已覆寫 {r.overriddenCount}
                    </span>
                  )}
                  {r.missingCastlePhoto && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#faf0dc] px-1.5 py-0.5 text-[10.5px] font-bold text-[#a5701f]">
                      <WarnIcon className="h-2.5 w-2.5 shrink-0" />
                      缺城堡照片
                    </span>
                  )}
                  {r.missingUniqueDetails && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#faf0dc] px-1.5 py-0.5 text-[10.5px] font-bold text-[#a5701f]">
                      <WarnIcon className="h-2.5 w-2.5 shrink-0" />
                      缺獨有單位
                    </span>
                  )}
                </div>
              </td>
              <td className="border-b border-[#eee8da] px-3.5 py-2.5 text-right">
                <Link href={`/admin/civs/${r.nameEn.toLowerCase()}`} className="text-xs font-bold text-[#8b6635]">
                  編輯 →
                </Link>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={4} className="px-3.5 py-8 text-center text-[12.5px] text-[#75705f]">
                沒有符合條件的文明
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
