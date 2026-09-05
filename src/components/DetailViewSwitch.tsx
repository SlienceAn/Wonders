"use client";

import { useState, type ReactNode } from "react";
import PageTransition from "@/components/PageTransition";

type View = "history" | "info";

function CastleTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 17V9l3-3 3 3v8M10 17V6l3-3 3 3v11" />
    </svg>
  );
}

function ScrollTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 4h9l3 3v9H4z" />
      <path d="M8 8h6M8 11h6M8 14h4" />
    </svg>
  );
}

// 詳細頁的「奇觀歷史／遊戲資訊」切換：奇觀歷史是奇觀本身的建築史文章，遊戲資訊是文明相關的
// 遊戲設定資料（城堡、文明圖徽、浮水印圖示等）。兩者內容在伺服器端就先渲染好，這裡只負責切換顯示。
// 標題列（文明名稱等）跟切換鈕合併成同一個區塊，不再用分隔線隔開；只分左右兩欄，右欄把切換鈕
// 跟工具列（回首頁／已到訪／跟團）合成「同一個」膠囊容器——中間用一道細直線分隔，格式塔
// 心理學的「共同區域」原則：讀起來是一組操作，而不是兩個各自浮動、互不相干的元件；
// 桌機/平板寬度夠時排單行，手機寬度不夠時（工具列本來就 md 以上才顯示）自然掉到下一行、置中。
// 切換鈕加小圖示，跟旁邊工具列的圖示語彙一致；順序改成遊戲資訊在左、奇觀歷史在右。
// 標題列（含切換鈕）用 sticky 貼在視窗頂端：手機版內容常常一長串要往下滑，貼齊頂端後不用
// 滑回最上面才能切換分頁，操作跟捲到哪裡無關，隨時一伸手就能切（系統狀態可見性／費茲定律）。
// 只把 PageTransition（進場滑動動畫，靠 overflow-hidden 裁切）包在內容區，不含標題列，
// 因為 overflow-hidden 的祖先元素會讓內部的 sticky 完全失效。
export default function DetailViewSwitch({
  defaultView,
  headerLeft,
  headerToolbar,
  historyContent,
  infoContent,
}: {
  defaultView: View;
  headerLeft: ReactNode;
  headerToolbar: ReactNode;
  historyContent: ReactNode;
  infoContent: ReactNode;
}) {
  const [view, setView] = useState<View>(defaultView);

  return (
    <>
      <div className="sticky top-0 z-20 flex shrink-0 flex-col items-center gap-y-2.5 border-b border-border-gold bg-white px-4 py-3 sm:px-8 sm:py-4 md:flex-row md:flex-wrap md:justify-between md:gap-3">
        <div className="flex w-full min-w-0 items-center gap-2 sm:gap-3 md:w-auto">{headerLeft}</div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center rounded-full border border-border-gold bg-parchment-panel p-1 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setView("info")}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 font-serif-tc font-bold transition-colors duration-100 active:scale-95 ${
                view === "info" ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              <CastleTabIcon className="h-[13px] w-[13px]" />
              遊戲資訊
            </button>
            <button
              type="button"
              onClick={() => setView("history")}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 font-serif-tc font-bold transition-colors duration-100 active:scale-95 ${
                view === "history" ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              <ScrollTabIcon className="h-[13px] w-[13px]" />
              奇觀歷史
            </button>

            <div className="hidden shrink-0 items-center md:flex">
              <div className="mx-1.5 h-5 w-px shrink-0 bg-border-gold" aria-hidden />
              {headerToolbar}
            </div>
          </div>
        </div>
      </div>

      <PageTransition>
        <div className={view === "history" ? "contents" : "hidden"}>{historyContent}</div>
        <div className={view === "info" ? "contents" : "hidden"}>{infoContent}</div>
      </PageTransition>
    </>
  );
}
