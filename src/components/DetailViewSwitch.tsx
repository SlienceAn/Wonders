"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import PageTransition from "@/components/PageTransition";

type View = "info" | "castle" | "history";

// 讓內容區裡的按鈕（遊戲資訊分頁的「閱讀考究」入口列）也能切分頁，不用把 setView 一路往下傳
const DetailViewContext = createContext<{ view: View; setView: (v: View) => void } | null>(null);

export function useDetailView() {
  const ctx = useContext(DetailViewContext);
  if (!ctx) throw new Error("useDetailView 必須在 DetailViewSwitch 底下使用");
  return ctx;
}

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

function PhotoTabIcon({ className }: { className?: string }) {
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
      <rect x="3" y="4" width="14" height="12" rx="2" />
      <path d="M3 13l4-4 3 3 3-3 4 4" />
      <circle cx="13.5" cy="7.5" r="1.2" />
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

const TABS: { key: View; label: string; Icon: typeof CastleTabIcon }[] = [
  { key: "info", label: "遊戲資訊", Icon: CastleTabIcon },
  { key: "castle", label: "城堡考究", Icon: PhotoTabIcon },
  { key: "history", label: "奇觀歷史", Icon: ScrollTabIcon },
];

// 詳細頁的三個分頁：遊戲資訊（文明相關的遊戲設定：城堡模型、圖徽、加成⋯⋯）、城堡考究
// （城堡模型取材自哪些現實建築，長文＋照片）、奇觀歷史（奇觀本身的建築史文章）。
// 城堡考究原本是遊戲資訊裡一個 200px 高的區塊，考據拉長到四五百字之後塞不下，做成彈窗又會
// 蓋住要對照的模型、手機返回鍵還會直接跳出整頁，所以獨立成分頁——順序照讀者的心智：
// 先看遊戲裡的東西，再看它從哪裡來，最後讀奇觀歷史。三者內容在伺服器端就先渲染好，這裡只
// 負責切換顯示。
// 標題列按「操作的性質」分成三處：最左是回首頁（離開這一頁的出口），中間是文明名稱，最右
// 是已到訪（資料狀態）與分頁切換（互斥三選一），各自用不同的填充層級表達自己的狀態。
// 標題列用 sticky 貼在視窗頂端：手機版內容常常一長串要往下滑，貼齊頂端後不用滑回最上面
// 才能切換分頁。只把 PageTransition（靠 overflow-hidden 裁切的進場動畫）包在內容區，不含
// 標題列，因為 overflow-hidden 的祖先元素會讓內部的 sticky 完全失效。
export default function DetailViewSwitch({
  defaultView,
  headerBack,
  headerLeft,
  headerToolbar,
  historyContent,
  infoContent,
  castleContent,
}: {
  defaultView: View;
  /** 最左側的返回動線（回首頁），md 以上才顯示；以下由底部固定列承接 */
  headerBack: ReactNode;
  headerLeft: ReactNode;
  /** 右側的「已到訪」狀態鈕，md 以上才顯示 */
  headerToolbar: ReactNode;
  historyContent: ReactNode;
  infoContent: ReactNode;
  castleContent: ReactNode;
}) {
  const [view, setView] = useState<View>(defaultView);

  return (
    <DetailViewContext.Provider value={{ view, setView }}>
      <div className="sticky top-0 z-20 border-b border-border-gold bg-white">
        {/* 手機版：名稱／類型跟切換鈕同一行，切換鈕是純圖示貼右側——手機寬度放不下
            「圖示＋文字」的版本。三顆各 44px，維持觸控規則。role="tablist"／role="tab"／
            aria-selected 跟桌機版一致：這三顆是互斥選項而不是獨立的開關。 */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2">{headerLeft}</div>
          <div
            role="tablist"
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border-gold bg-parchment-panel p-1"
          >
            {TABS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                onClick={() => setView(key)}
                aria-label={label}
                aria-selected={view === key}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-100 active:scale-95 ${
                  view === key ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </button>
            ))}
          </div>
        </div>

        {/* 平板／桌機：「圖示＋文字」的切換鈕，寬度夠放得下。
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

            <div
              role="tablist"
              className="inline-flex items-center rounded-full border border-border-gold bg-parchment-panel p-1 text-xs sm:text-sm"
            >
              {TABS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={view === key}
                  onClick={() => setView(key)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 font-serif-tc font-bold transition-colors duration-100 active:scale-95 ${
                    view === key ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
                  }`}
                >
                  <Icon className="h-[13px] w-[13px]" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <PageTransition>
        <div className={view === "history" ? "contents" : "hidden"}>{historyContent}</div>
        <div className={view === "info" ? "contents" : "hidden"}>{infoContent}</div>
        <div className={view === "castle" ? "contents" : "hidden"}>{castleContent}</div>
      </PageTransition>
    </DetailViewContext.Provider>
  );
}
