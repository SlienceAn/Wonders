// civs/[slug] 專屬 Suspense fallback：只套用在文明詳細頁，不會波及首頁（首頁的 loading.tsx
// 在 app/(home)/ 路由群組底下，範圍互不重疊）。版面照抄詳細頁殼層，內容全部換成骨架閃爍色塊。
function SkeletonFloatBox() {
  return (
    <div>
      <div className="skeleton-shimmer mx-auto mb-2 h-3.5 w-16 rounded" />
      <div className="skeleton-shimmer aspect-[4/3] w-full rounded" />
    </div>
  );
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-parchment sm:p-6 md:p-6 bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
      <div className="relative mx-auto w-full md:w-[94%] 2xl:h-full 2xl:w-[95%]">
        {/* 標題列 */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-gold px-4 py-4 sm:px-8 sm:py-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="skeleton-shimmer h-9 w-9 shrink-0 rounded-lg sm:h-11 sm:w-11" />
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <div className="skeleton-shimmer h-5 w-32 rounded sm:h-6 sm:w-40" />
              <div className="skeleton-shimmer h-6 w-16 rounded-full" />
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <div className="skeleton-shimmer h-8 w-20 rounded-full" />
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
          </div>
        </div>

        {/* 左：圖片／地圖／現存樣貌(6)　右：文明資訊／奇觀歷史(4) */}
        <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] 2xl:min-h-0 2xl:flex-1">
          <div className="relative flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0">
            <div className="min-h-0 flex-1 lg:pr-72">
              <div className="skeleton-shimmer h-[300px] w-full rounded-lg sm:h-[380px] 2xl:h-full" />
            </div>

            <div className="hidden shrink-0 flex-col gap-2 rounded-lg border border-border-gold bg-white p-4 2xl:flex">
              <div className="skeleton-shimmer h-3.5 w-20 rounded" />
              <div className="skeleton-shimmer h-3 w-full rounded" />
              <div className="skeleton-shimmer h-3 w-11/12 rounded" />
              <div className="skeleton-shimmer mt-2 h-3.5 w-24 rounded" />
              <div className="skeleton-shimmer h-3 w-full rounded" />
            </div>

            <div className="grid grid-cols-2 gap-3 lg:flex lg:w-64 lg:flex-col lg:absolute lg:right-4 lg:top-4 lg:z-10">
              <SkeletonFloatBox />
              <SkeletonFloatBox />
            </div>
          </div>

          <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
            {/* 手機／平板：遊戲資訊摺疊卡骨架 */}
            <div className="shrink-0 rounded-lg border border-border-gold bg-white p-4 2xl:hidden">
              <div className="skeleton-shimmer mb-3 h-4 w-24 rounded" />
              <div className="skeleton-shimmer mb-2 h-3 w-full rounded" />
              <div className="skeleton-shimmer mb-2 h-3 w-11/12 rounded" />
              <div className="skeleton-shimmer h-3 w-4/5 rounded" />
            </div>

            {/* 桌機（2xl+）：文章骨架 */}
            <div className="hidden min-h-0 flex-col gap-3 2xl:flex">
              <div className="skeleton-shimmer h-5 w-28 rounded" />
              <div className="skeleton-shimmer h-3.5 w-full rounded" />
              <div className="skeleton-shimmer h-3.5 w-11/12 rounded" />
              <div className="skeleton-shimmer h-3.5 w-3/4 rounded" />
              <div className="skeleton-shimmer mt-3 h-5 w-24 rounded" />
              <div className="skeleton-shimmer h-3.5 w-full rounded" />
              <div className="skeleton-shimmer h-3.5 w-10/12 rounded" />
              <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
            </div>
          </div>
        </div>

        {/* 手機版底部留白：避開下方固定翻頁列的高度 */}
        <div className="h-[76px] shrink-0 md:hidden" aria-hidden />

        {/* 手機版底部固定翻頁列骨架 */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border-gold bg-parchment-header shadow-[0_-4px_14px_rgba(74,53,32,0.15)] md:hidden">
          <div className="flex w-[20%] shrink-0 flex-col items-center justify-center gap-1.5 px-1 py-3.5">
            <div className="skeleton-shimmer h-5 w-5 rounded" />
            <div className="skeleton-shimmer h-2.5 w-10 rounded" />
          </div>
          <div className="flex flex-1 items-center justify-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
          </div>
          <div className="flex w-[20%] shrink-0 flex-col items-center justify-center gap-1.5 px-1 py-3.5">
            <div className="skeleton-shimmer h-5 w-5 rounded" />
            <div className="skeleton-shimmer h-2.5 w-10 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
