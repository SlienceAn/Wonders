// Next.js App Router 內建 Suspense fallback：切換到首頁、資料尚未就緒時自動顯示，
// 資料到位後自動換成 HomeContent。外層殼層跟 HomeContent 一致，避免換入時版面跳動。

// 骨架卡片形狀跟 CivCard.tsx 一致：手機是置中堆疊排版，桌機／平板是圖示在左、
// 徽章在右的列狀排版，兩種骨架分開切換，資料到位時形狀才不會跳動
function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-2xl border border-border-gold bg-white p-3 sm:p-5">
      <div className="flex flex-col items-center gap-1.5 sm:hidden">
        <div className="skeleton-shimmer h-12 w-12 rounded-xl" />
        <div className="skeleton-shimmer h-4 w-20 rounded" />
        <div className="skeleton-shimmer h-3 w-14 rounded-full" />
      </div>

      <div className="hidden sm:block">
        <div className="flex items-start justify-between gap-2">
          <div className="skeleton-shimmer h-16 w-16 rounded-xl" />
          <div className="skeleton-shimmer mt-1 h-4 w-10 rounded" />
        </div>
        <div className="mb-4 mt-4 flex flex-col gap-2">
          <div className="skeleton-shimmer h-5 w-3/5 rounded" />
          <div className="skeleton-shimmer h-3.5 w-2/5 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      {/* 漸層橫幅＋膠囊導覽列骨架 */}
      <div className="shrink-0 bg-gradient-to-r from-gold-light via-gold-dark to-brown px-4 py-3 sm:px-6">
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-white px-4 py-2.5 shadow-lg sm:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark text-sm text-white"
            >
              ⛩
            </span>
            <span className="font-serif-tc text-base font-black text-brown">世界奇觀</span>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <span className="text-sm font-bold text-gold-dark">文明總覽</span>
            <span className="text-sm font-bold text-brown-soft">修道院總覽</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="skeleton-shimmer h-11 w-11 rounded-full" />
            <div className="skeleton-shimmer hidden h-4 w-20 rounded sm:block" />
            <div className="skeleton-shimmer h-11 w-24 rounded-full" />
          </div>

          <div className="flex w-full items-center gap-2 md:hidden">
            <span className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-gold-dark text-center text-xs font-bold text-white">
              文明總覽
            </span>
            <span className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-parchment-panel text-center text-xs font-bold text-brown-soft">
              修道院總覽
            </span>
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 pb-2 pt-6 text-center sm:px-8">
        <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
          文明總覽
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          AoE II World Wonders
        </p>
      </div>

      <main className="flex-1 px-4 pb-12 pt-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 15 }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
