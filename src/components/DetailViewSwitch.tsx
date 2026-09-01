"use client";

import { useState, type ReactNode } from "react";

type View = "history" | "info";

// 詳細頁的「奇觀歷史／遊戲資訊」切換：奇觀歷史是奇觀本身的建築史文章，遊戲資訊是文明相關的
// 遊戲設定資料（城堡、文明圖徽、浮水印圖示等）。兩者內容在伺服器端就先渲染好，這裡只負責切換顯示。
export default function DetailViewSwitch({
  defaultView,
  historyContent,
  infoContent,
}: {
  defaultView: View;
  historyContent: ReactNode;
  infoContent: ReactNode;
}) {
  const [view, setView] = useState<View>(defaultView);

  return (
    <>
      <div className="flex shrink-0 justify-center border-b border-border-gold bg-white py-3">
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
      </div>

      <div className={view === "history" ? "contents" : "hidden"}>{historyContent}</div>
      <div className={view === "info" ? "contents" : "hidden"}>{infoContent}</div>
    </>
  );
}
