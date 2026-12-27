"use client";

import { toggleVisited, useIsVisited } from "@/lib/visited";

// 文明詳細頁標題列的「已到訪」開關：真正的切換開關（track＋滑塊），不是按鈕——這是一個
// 二元狀態（到訪過／沒到訪過），切換開關比「文字會變來變去的按鈕」更直接傳達「這是一個
// 可以撥動的狀態」。開啟時滑塊推到右側、底色轉金，文字維持「已到訪」在左邊當標籤。
export default function DetailVisitedToggle({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-2">
      <span className="font-sans-tc text-sm font-bold text-brown-soft">已到訪</span>
      <button
        type="button"
        role="switch"
        aria-checked={visited}
        onClick={() => toggleVisited(nameEn)}
        title={visited ? "已標記到訪，點擊取消" : "標記已到訪"}
        className={`relative flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 ${
          visited ? "border-gold-dark bg-gold-dark" : "border-border-gold bg-white"
        }`}
      >
        <span
          aria-hidden
          className={`absolute h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
            visited ? "translate-x-[22px]" : "translate-x-[3px]"
          } ${visited ? "" : "border border-border-gold"}`}
        />
      </button>
    </label>
  );
}
