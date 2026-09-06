"use client";

import { toggleVisited, useIsVisited } from "@/lib/visited";

function FlagIcon({ className, solid }: { className?: string; solid?: boolean }) {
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
      <path
        d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"
        fill={solid ? "currentColor" : "none"}
      />
      <path d="M4 22V4" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

// 桌機詳細頁標題列右側的「已到訪」狀態鈕（md 以上才顯示；以下由底部固定列 DetailBottomBar
// 承接）。原本跟分頁切換鈕共用同一個膠囊容器，開啟時的樣式也跟「目前選中的分頁」一樣是
// 實心金底白字——同一列出現兩顆長得一模一樣的金色膠囊，一個代表「你在看哪一頁」，一個代表
// 「你標記過這個奇觀」，使用者無從分辨。改成獨立一顆鈕、開啟時用淺金底＋深金邊，跟分頁的
// 實心金底在填充層級上拉開：權重較低＝這是資料狀態，不是目前位置。
//
// 開關的三個訊號同時改變（底色／旗標填滿／加上打勾），任一項單獨都不足以在掃讀時站得住。
// 文字也跟著狀態走：關閉時寫「標記到訪」（動作，說明按下去會發生什麼），開啟才寫「已到訪」
// （狀態）——兩種狀態都寫「已到訪」在關閉時等於在騙人。
export default function DetailVisitedToggle({ nameEn }: { nameEn: string }) {
  const visited = useIsVisited(nameEn);

  return (
    <button
      type="button"
      onClick={() => toggleVisited(nameEn)}
      aria-pressed={visited}
      title={visited ? "已標記到訪，點擊取消" : "標記已到訪"}
      className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 font-serif-tc text-sm font-bold transition-colors duration-100 active:scale-95 ${
        visited
          ? "border-gold-dark bg-parchment-header text-brown"
          : "border-border-gold bg-white text-brown-soft hover:border-gold-dark hover:text-gold-dark"
      }`}
    >
      <FlagIcon className="h-[15px] w-[15px]" solid={visited} />
      {visited ? "已到訪" : "標記到訪"}
      {visited && <CheckIcon className="h-[13px] w-[13px]" />}
    </button>
  );
}
