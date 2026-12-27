"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";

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

// 詳細頁的三個視角（遊戲資訊／城堡考究／奇觀歷史）現在是三個獨立子路由（見
// civs/[slug]/layout.tsx），不再是同一個頁面裡切換的 client state。這個標題列
// 因此改用 usePathname 判斷目前在哪個視角，不再需要 DetailViewSwitch 的 context：
// 在遊戲資訊頁（backHref 本身）顯示已到訪鈕，在子頁（history／castle）顯示「返回
// 遊戲資訊」——這顆鈕現在是真正的 <Link>，點擊即導航（原則二），不是切換 state。
// 放在 layout.tsx 裡、包住三個子路由的 {children}，三個視角之間切換時這層標題列
// 不會重新掛載，維持原本切換分頁時「標題列不閃動」的體感。
export default function DetailHeader({
  backHref,
  headerBack,
  headerLeft,
  headerToolbar,
}: {
  /** 遊戲資訊頁（預設視角）的路徑；目前路徑不等於這個值時代表在子頁 */
  backHref: string;
  /** 最左側的返回動線（回首頁），md 以上才顯示；以下由底部固定列承接 */
  headerBack: ReactNode;
  headerLeft: ReactNode;
  /** 右側的「已到訪」狀態鈕，md 以上才顯示；只在遊戲資訊頁出現，子頁換成返回鈕 */
  headerToolbar: ReactNode;
}) {
  const pathname = usePathname();
  const isSubView = pathname !== backHref;

  return (
    <div className="sticky top-0 z-20 border-b border-border-gold bg-white">
      {/* 手機版：名稱／類型跟右側鈕同一行。在遊戲資訊頁右側留空（已到訪鈕在底部固定列），
          離開遊戲資訊時右側換成返回鈕，44px 維持觸控規則。 */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">{headerLeft}</div>
        {isSubView && (
          <Link
            href={backHref}
            aria-label="返回遊戲資訊"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-gold text-brown-soft transition-colors active:bg-parchment-panel"
          >
            <BackArrowIcon className="h-[18px] w-[18px]" />
          </Link>
        )}
      </div>

      {/* 平板／桌機：左群組是「離開這一頁」＋「你在看哪個文明」，右群組是「標記到訪」
          （只在遊戲資訊頁）或「返回遊戲資訊」（在子頁）。 */}
      <div className="hidden items-center justify-between gap-3 px-8 py-4 sm:flex sm:flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            {headerBack}
            <div className="h-[26px] w-px shrink-0 bg-border-gold" aria-hidden />
          </div>
          {headerLeft}
        </div>

        {!isSubView ? (
          <div className="hidden md:block">{headerToolbar}</div>
        ) : (
          <Link
            href={backHref}
            className="flex min-h-11 items-center gap-1.5 rounded-full border border-border-gold px-4 font-sans-tc text-sm font-bold text-brown-soft transition-colors hover:border-gold-dark hover:text-brown active:scale-95"
          >
            <BackArrowIcon className="h-[15px] w-[15px]" />
            返回遊戲資訊
          </Link>
        )}
      </div>
    </div>
  );
}
