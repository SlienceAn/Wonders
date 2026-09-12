"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

// 遊戲資訊分頁裡的入口列，取代原本 200px 高、要裁切再「展開全文」的區塊。長文（城堡考究、
// 奇觀歷史）搬去獨立狀態後，這裡只留標題、名稱清單，以及一顆切過去的按鈕——不放縮圖，
// 縮圖跟圖片框裡的模型長得太像，這裡只需要文字資訊。切過去要捲回頂端——手機內容長，
// 不捲的話會落在文章中段。
export default function DetailEntryRow({
  heading,
  items,
  buttonLabel,
  targetView,
}: {
  heading: string;
  /** 名稱清單：城堡考究可能有多處原型，奇觀歷史通常只有一項，en 留空時只顯示中文 */
  items: { zh: string; en?: string }[];
  buttonLabel: string;
  targetView: "castle" | "history";
}) {
  const { setView } = useDetailView();
  return (
    <div className="flex w-full shrink-0 items-center gap-4 rounded-lg border border-border-gold bg-parchment-panel p-3.5 pr-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-center gap-1.5 font-serif-tc text-[15px] font-bold text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] shrink-0 rounded-sm bg-gold-dark" />
          {heading}
        </p>
        {items.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {items.map(({ zh, en }) => (
              <li key={zh} className="flex items-baseline gap-2 text-sm">
                <span aria-hidden className="text-[6px] text-gold-dark">●</span>
                <span className="font-serif-tc font-black text-brown">{zh}</span>
                {en && <span className="font-mono text-xs text-gold-dark">{en}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setView(targetView);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-gold-dark px-4 font-serif-tc text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-brown active:scale-95"
      >
        {buttonLabel}
      </button>
    </div>
  );
}
