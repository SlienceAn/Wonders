// 遊戲資訊頁（預設視角）專屬 Suspense fallback。標題列／底部固定列現在在 layout.tsx
// 裡，不會被這層 Suspense 包住（layout 本身的資料都是同步或極快的 fs.existsSync，
// 不需要骨架屏），這裡只需要畫內容區的骨架——形狀跟真實內容對不上，切換瞬間畫面會
// 整個跳動，看起來就像「擠成一坨」。
export default function Loading() {
  return (
    <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]">
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5">
        {/* 城堡／奇觀開關＋標題，形狀對齊 WonderCastleSwitch 的 50px_1fr_50px 三欄 */}
        <div className="grid shrink-0 grid-cols-[50px_1fr_50px] items-center gap-2">
          <div className="skeleton-shimmer h-[68px] w-[50px] rounded-2xl" />
          <div className="skeleton-shimmer mx-auto h-6 w-20 rounded" />
          <div aria-hidden />
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="skeleton-shimmer aspect-[4/3] w-full max-w-md rounded-lg" />
        </div>

        {/* 原型建築／奇觀歷史入口卡 */}
        <div className="skeleton-shimmer h-[72px] w-full shrink-0 rounded-lg" />
      </div>

      <div className="relative flex min-w-0 flex-col border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:border-l 2xl:border-t-0">
        <div className="flex flex-col gap-3.5">
          {/* 文明簡介引言 */}
          <div className="flex flex-col gap-2 px-8 py-2">
            <div className="skeleton-shimmer h-3.5 w-full rounded" />
            <div className="skeleton-shimmer h-3.5 w-11/12 rounded" />
            <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
          </div>
          {/* 文明原型／文明紋章／獨特單位等小節，形狀對齊 InfoSection：金色短豎條標題＋內文 */}
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 border-t border-dashed border-border-gold pt-3.5"
            >
              <div className="skeleton-shimmer h-4 w-24 rounded" />
              <div className="skeleton-shimmer h-3 w-full rounded" />
              <div className="skeleton-shimmer h-3 w-10/12 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
