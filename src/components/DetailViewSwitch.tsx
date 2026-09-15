"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import PageTransition from "@/components/PageTransition";

export type View = "info" | "castle" | "history";

// 讓內容區裡的按鈕（遊戲資訊分頁的「閱讀考究」「閱讀歷史」入口列）也能切分頁，不用把
// setView 一路往下傳
const DetailViewContext = createContext<{
  view: View;
  setView: (v: View) => void;
} | null>(null);

export function useDetailView() {
  const ctx = useContext(DetailViewContext);
  if (!ctx) throw new Error("useDetailView 必須在 DetailViewProvider 底下使用");
  return ctx;
}

// view 狀態搬到這裡獨立持有（不再包在 DetailViewSwitch 內部），讓 page.tsx 最外層的
// 高度鎖定容器（DetailHeightLock）也能讀到目前是哪個分頁——奇觀歷史頁的正文不再限制
// 高度、需要整頁自然捲動，外層的 2xl:h-screen 鎖定必須跟著這個狀態拿掉，但那層容器
// 在 DetailViewSwitch 外面，得靠共同的 Provider 往上提一層才讀得到。
export function DetailViewProvider({
  defaultView,
  children,
}: {
  defaultView: View;
  children: ReactNode;
}) {
  const [view, setView] = useState<View>(defaultView);
  return (
    <DetailViewContext.Provider value={{ view, setView }}>
      {children}
    </DetailViewContext.Provider>
  );
}

function BackArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12.5 4 6 10l6.5 6" />
    </svg>
  );
}

// 詳細頁的三個狀態：遊戲資訊（文明相關的遊戲設定：城堡／奇觀模型、圖徽、加成⋯⋯）、城堡考究
// （城堡模型取材自哪些現實建築，長文＋照片）、奇觀歷史（奇觀本身的建築史文章）。後兩者原本
// 用頂部三分頁膠囊互相切換；改成「遊戲資訊」裡各放一張入口小卡點過去，頂部只在離開遊戲資訊
// 時換成一顆「返回遊戲資訊」，不常駐三選一分頁列——城堡／奇觀的圖切換是更高頻的操作，那個
// 改成遊戲資訊頁面內的局部開關（見 WonderCastleSwitch），不需要離開頁面。
// 標題列按「操作的性質」分成三處：最左是回首頁（離開這一頁的出口），中間是文明名稱，最右
// 是已到訪（資料狀態）／返回鈕（離開子頁的出口），各自用不同的填充層級表達自己的狀態。
// 標題列用 sticky 貼在視窗頂端：手機版內容常常一長串要往下滑，貼齊頂端後不用滑回最上面
// 才能返回。只把 PageTransition（靠 overflow-hidden 裁切的進場動畫）包在內容區，不含
// 標題列，因為 overflow-hidden 的祖先元素會讓內部的 sticky 完全失效。
export default function DetailViewSwitch({
  headerBack,
  headerLeft,
  headerToolbar,
  historyContent,
  infoContent,
  castleContent,
}: {
  /** 最左側的返回動線（回首頁），md 以上才顯示；以下由底部固定列承接 */
  headerBack: ReactNode;
  headerLeft: ReactNode;
  /** 右側的「已到訪」狀態鈕，md 以上才顯示；只在遊戲資訊頁出現，子頁換成返回鈕 */
  headerToolbar: ReactNode;
  historyContent: ReactNode;
  infoContent: ReactNode;
  castleContent: ReactNode;
}) {
  const { view, setView } = useDetailView();
  const backToInfo = () => {
    setView("info");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="sticky top-0 z-20 border-b border-border-gold bg-white">
        {/* 手機版：名稱／類型跟右側鈕同一行。在遊戲資訊頁右側留空（已到訪鈕在底部固定列），
            離開遊戲資訊時右側換成返回鈕，44px 維持觸控規則。 */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {headerLeft}
          </div>
          {view !== "info" && (
            <button
              type="button"
              onClick={backToInfo}
              aria-label="返回遊戲資訊"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-gold text-brown-soft transition-colors active:bg-parchment-panel"
            >
              <BackArrowIcon className="h-[18px] w-[18px]" />
            </button>
          )}
        </div>

        {/* 平板／桌機：左群組是「離開這一頁」＋「你在看哪個文明」，右群組是「標記到訪」
            （只在遊戲資訊頁）或「返回遊戲資訊」（在子頁）。 */}
        <div className="hidden items-center justify-between gap-3 px-8 py-4 sm:flex sm:flex-wrap">
          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden shrink-0 items-center gap-3 md:flex">
              {headerBack}
              <div
                className="h-[26px] w-px shrink-0 bg-border-gold"
                aria-hidden
              />
            </div>
            {headerLeft}
          </div>

          {view === "info" ? (
            <div className="hidden md:block">{headerToolbar}</div>
          ) : (
            <button
              type="button"
              onClick={backToInfo}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-border-gold px-4 font-serif-tc text-sm font-bold text-brown-soft transition-colors hover:border-gold-dark hover:text-brown active:scale-95"
            >
              <BackArrowIcon className="h-[15px] w-[15px]" />
              返回遊戲資訊
            </button>
          )}
        </div>
      </div>

      <PageTransition>
        <div className={view === "history" ? "contents" : "hidden"}>
          {historyContent}
        </div>
        <div className={view === "info" ? "contents" : "hidden"}>
          {infoContent}
        </div>
        <div className={view === "castle" ? "contents" : "hidden"}>
          {castleContent}
        </div>
      </PageTransition>
    </>
  );
}
