import Link from "next/link";

// 遊戲資訊分頁裡的入口列，取代原本 200px 高、要裁切再「展開全文」的區塊。長文（城堡考究、
// 奇觀歷史）搬去獨立子路由後，這裡只留標題、名稱摘要，以及一顆連去對應路由的按鈕——不放
// 縮圖，縮圖跟圖片框裡的模型長得太像，這裡只需要文字資訊。點擊是真正的導航（原則二），
// Next.js 預設就會捲回頁面頂端，不用再手動 scrollTo。
// 名稱摘要固定單行（超出用刪節號），不像逐條列點那樣隨數量變高——查過現有 59 個文明的
// 原型建築數量分布，最多是 4 處（僅緬甸人一例），上限訂在 4 剛好讓現有資料全部完整顯示，
// 一個字都不會被裁掉；只有未來出現超過 4 處的文明才會在第 4 個名稱後接刪節號，此時
// 靠標題旁的「共 N 處」徽章補上完整數量。
const MAX_NAMES_SHOWN = 4;

export default function DetailEntryRow({
  heading,
  items,
  buttonLabel,
  href,
}: {
  heading: string;
  /** 名稱清單：城堡考究可能有多處原型，奇觀歷史通常只有一項，en 留空時只顯示中文 */
  items: { zh: string; en?: string }[];
  buttonLabel: string;
  /** 目標子路由路徑，例如 /civs/ethiopians/castle */
  href: string;
}) {
  const shown = items.slice(0, MAX_NAMES_SHOWN);
  const overflowing = items.length > MAX_NAMES_SHOWN;

  return (
    <div className="flex w-full shrink-0 items-center gap-4 rounded-lg border border-border-gold bg-parchment-panel p-3.5 pr-4">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-sans-tc text-[15px] font-bold text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] shrink-0 rounded-sm bg-gold-dark" />
          {heading}
          {items.length > 1 && (
            <span className="rounded-full bg-parchment-header px-2 py-px font-serif-tc text-[11px] font-bold text-brown-soft">
              共 {items.length} 處
            </span>
          )}
        </p>
        {items.length > 0 ? (
          <p className="mt-1 truncate text-sm text-brown-soft">
            {items.length === 1 ? (
              <>
                <span className="font-sans-tc font-black text-brown">{shown[0].zh}</span>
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
      <Link
        href={href}
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-gold-dark px-4 font-sans-tc text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-brown active:scale-95"
      >
        {buttonLabel}
      </Link>
    </div>
  );
}
