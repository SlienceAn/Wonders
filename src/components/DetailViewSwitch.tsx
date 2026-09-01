"use client";

import { useState, type ReactNode } from "react";

type View = "history" | "info";

// 詳細頁的「奇觀歷史／遊戲資訊」切換：奇觀歷史是奇觀本身的建築史文章，遊戲資訊是文明相關的
// 遊戲設定資料（城堡、文明圖徽、浮水印圖示等）。兩者內容在伺服器端就先渲染好，這裡只負責切換顯示。
// 標題列（文明名稱等）跟切換鈕合併成同一個區塊，不再用分隔線隔開；只分左右兩欄，右欄把切換鈕
// 跟工具列（回首頁／已到訪／跟團）合成一組靠右對齊；桌機/平板寬度夠時排單行，手機寬度不夠時
// 右邊這組（工具列本來就 md 以上才顯示）自然掉到下一行、置中。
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
      <div className="flex shrink-0 flex-col items-center gap-y-2.5 border-b border-border-gold px-4 py-3 sm:px-8 sm:py-4 md:flex-row md:flex-wrap md:justify-between md:gap-3">
        <div className="flex w-full min-w-0 items-center gap-2 sm:gap-3 md:w-auto">{headerLeft}</div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex rounded-full border border-border-gold bg-parchment-panel p-1 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setView("history")}
              className={`rounded-full px-4 py-1.5 font-serif-tc font-bold transition-colors ${
                view === "history" ? "bg-gold-dark text-white" : "text-brown-soft"
              }`}
            >
              奇觀歷史
            </button>
            <button
              type="button"
              onClick={() => setView("info")}
              className={`rounded-full px-4 py-1.5 font-serif-tc font-bold transition-colors ${
                view === "info" ? "bg-gold-dark text-white" : "text-brown-soft"
              }`}
            >
              遊戲資訊
            </button>
          </div>

          <div className="hidden shrink-0 md:flex">{headerToolbar}</div>
        </div>
      </div>

      <div className={view === "history" ? "contents" : "hidden"}>{historyContent}</div>
      <div className={view === "info" ? "contents" : "hidden"}>{infoContent}</div>
    </>
  );
}
