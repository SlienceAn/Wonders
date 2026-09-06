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
// 標題列按「操作的性質」分成三處，不再把全部塞進同一個膠囊：最左是回首頁（離開這一頁的
// 出口），中間是文明名稱，最右是已到訪（資料狀態）與分頁切換（互斥二選一）。先前的版本引用
// 格式塔的「共同區域」原則把它們合成一個膠囊，但共同區域的前提是這些東西真的屬於同一組——
// 分頁是 radio、已到訪是 toggle、回首頁是導航連結，行為模型完全不同，一道 1px 細線扛不起
// 這個分界；更嚴重的是「選中的分頁」與「已到訪開啟」都用實心金底白字，同一列出現兩顆一模
// 一樣的金色膠囊卻代表不同意思。拆開後各自用不同的填充層級表達自己的狀態。
// 桌機/平板寬度夠時排單行，寬度不夠時右群組整組掉到下一行、置中。
// 切換鈕加小圖示，跟旁邊工具列的圖示語彙一致；順序改成遊戲資訊在左、奇觀歷史在右。
// 標題列（含切換鈕）用 sticky 貼在視窗頂端：手機版內容常常一長串要往下滑，貼齊頂端後不用
// 滑回最上面才能切換分頁，操作跟捲到哪裡無關，隨時一伸手就能切（系統狀態可見性／費茲定律）。
// 只把 PageTransition（進場滑動動畫，靠 overflow-hidden 裁切）包在內容區，不含標題列，
// 因為 overflow-hidden 的祖先元素會讓內部的 sticky 完全失效。
export default function DetailViewSwitch({
  defaultView,
  headerBack,
  headerLeft,
  headerToolbar,
  historyContent,
  infoContent,
}: {
  defaultView: View;
  /** 最左側的返回動線（回首頁），md 以上才顯示；以下由底部固定列承接 */
  headerBack: ReactNode;
  headerLeft: ReactNode;
  /** 右側的「已到訪」狀態鈕，md 以上才顯示 */
  headerToolbar: ReactNode;
  historyContent: ReactNode;
  infoContent: ReactNode;
}) {
  const [view, setView] = useState<View>(defaultView);

  return (
    <>
      <div className="sticky top-0 z-20 border-b border-border-gold bg-white">
        {/* 手機版：名稱／類型跟切換鈕同一行，切換鈕改成純圖示（不顯示文字標籤）貼右側，不再像
            桌機版那樣另起一行——手機寬度放不下「圖示＋文字」的版本，所以是另外設計的排版，
            不是桌機版縮小塞進去。圖示沿用桌機版切換鈕同一組造型，選中狀態配色邏輯也一致。
            role="tablist"／role="tab"／aria-selected 跟桌機版一致：這兩顆是互斥選項而不是
            兩顆獨立的開關，先前手機版用 aria-pressed，輔助技術會讀成兩個獨立的切換鈕。 */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2">{headerLeft}</div>
          <div
            role="tablist"
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border-gold bg-parchment-panel p-1"
          >
            <button
              type="button"
              role="tab"
              onClick={() => setView("info")}
              aria-label="遊戲資訊"
              aria-selected={view === "info"}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-100 active:scale-95 ${
                view === "info" ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              <CastleTabIcon className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              role="tab"
              onClick={() => setView("history")}
              aria-label="奇觀歷史"
              aria-selected={view === "history"}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-100 active:scale-95 ${
                view === "history" ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              <ScrollTabIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        {/* 平板／桌機：維持原本「圖示＋文字」的切換鈕，寬度夠放得下。
            左群組是「離開這一頁」＋「你在看哪個文明」，右群組是「標記到訪」＋「看哪一段內容」。 */}
        <div className="hidden items-center justify-between gap-3 px-8 py-4 sm:flex sm:flex-wrap">
          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden shrink-0 items-center gap-3 md:flex">
              {headerBack}
              <div className="h-[26px] w-px shrink-0 bg-border-gold" aria-hidden />
            </div>
            {headerLeft}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {/* 已到訪：獨立一顆狀態鈕，不放進分頁膠囊裡——它是資料狀態，不是目前位置 */}
            <div className="hidden md:block">{headerToolbar}</div>

            {/* 分頁：互斥二選一，維持 segmented control */}
            <div
              role="tablist"
              className="inline-flex items-center rounded-full border border-border-gold bg-parchment-panel p-1 text-xs sm:text-sm"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === "info"}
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
                role="tab"
                aria-selected={view === "history"}
                onClick={() => setView("history")}
                className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 font-serif-tc font-bold transition-colors duration-100 active:scale-95 ${
                  view === "history" ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
                }`}
              >
                <ScrollTabIcon className="h-[13px] w-[13px]" />
                奇觀歷史
              </button>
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
