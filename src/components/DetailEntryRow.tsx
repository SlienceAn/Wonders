"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

// 遊戲資訊分頁裡的入口列，取代原本 200px 高、要裁切再「展開全文」的區塊。長文（城堡考究、
// 奇觀歷史）搬去獨立狀態後，這裡只留標題、名稱摘要，以及一顆切過去的按鈕——不放縮圖，
// 縮圖跟圖片框裡的模型長得太像，這裡只需要文字資訊。切過去要捲回頂端——手機內容長，
// 不捲的話會落在文章中段。
// 名稱摘要固定單行（超出用刪節號），不像逐條列點那樣隨數量變高——查過現有 59 個文明的
// 原型建築數量分布，最多是 4 處（僅緬甸人一例），上限訂在 4 剛好讓現有資料全部完整顯示，
// 一個字都不會被裁掉；只有未來出現超過 4 處的文明才會在第 4 個名稱後接刪節號，此時
// 靠標題旁的「共 N 處」徽章補上完整數量。
const MAX_NAMES_SHOWN = 4;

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
  const shown = items.slice(0, MAX_NAMES_SHOWN);
  const overflowing = items.length > MAX_NAMES_SHOWN;

  return (
    <div className="flex w-full shrink-0 items-center gap-4 rounded-lg border border-border-gold bg-parchment-panel p-3.5 pr-4">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-serif-tc text-[15px] font-bold text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] shrink-0 rounded-sm bg-gold-dark" />
          {heading}
          {items.length > 1 && (
            <span className="rounded-full bg-parchment-header px-2 py-px font-sans-tc text-[11px] font-bold text-brown-soft">
              共 {items.length} 處
            </span>
          )}
        </p>
        {items.length > 0 ? (
          <p className="mt-1 truncate text-sm text-brown-soft">
            {items.length === 1 ? (
              <>
                <span className="font-serif-tc font-black text-brown">{shown[0].zh}</span>
                {shown[0].en && <span className="ml-1.5 font-mono text-xs text-gold-dark">{shown[0].en}</span>}
              </>
            ) : (
              <>
                {shown.map((item) => item.zh).join("、")}
                {overflowing && "……"}
              </>
            )}
          </p>
        ) : (
          <p className="mt-1 truncate text-sm text-brown-soft">沒有明確的單一候選，詳情請見完整考據</p>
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
