// Next.js App Router 內建 Suspense fallback：切換到首頁、資料尚未就緒時自動顯示，
// 資料到位後自動換成 HomeContent。外層殼層跟 HomeContent 一致，避免換入時版面跳動。
const badgeClip = "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)";
const plaqueClip = "polygon(3% 0, 97% 0, 100% 50%, 97% 100%, 3% 100%, 0 50%)";

function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-2xl border border-border-gold bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="skeleton-shimmer h-16 w-16 rounded-xl" />
        <div className="skeleton-shimmer mt-1 h-4 w-10 rounded" />
      </div>
      <div className="mb-4 mt-4 flex flex-col gap-2">
        <div className="skeleton-shimmer h-5 w-3/5 rounded" />
        <div className="skeleton-shimmer h-3.5 w-2/5 rounded" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-parchment md:flex-row">
      {/* 手機版標題列 */}
      <div className="flex h-[50px] items-center justify-between border-b border-border-gold bg-parchment-panel px-4 md:hidden">
        <span className="flex items-center gap-1.5 text-sm font-bold text-brown">
          <span aria-hidden>⛩</span> 世界奇觀
        </span>
        <div className="flex gap-0.5 rounded-full border border-border-gold bg-white p-0.5">
          <span className="rounded-full bg-gold-dark px-2.5 py-1 text-[10.5px] font-semibold text-white">
            文明
          </span>
          <span className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold text-brown-soft">
            寺
          </span>
        </div>
      </div>

      {/* 左側側邊欄：桌機版才顯示 */}
      <aside className="hidden shrink-0 flex-col gap-6 border-b border-border-gold bg-parchment-panel pb-8 md:flex md:h-full md:w-64 md:overflow-y-auto md:border-b-0 md:border-r lg:w-72 xl:w-80">
        <div
          className="mx-6 bg-gold-dark px-[5px] pb-[5px] pt-0 shadow-md lg:mx-8 xl:mx-10"
          style={{ clipPath: badgeClip }}
        >
          <div
            className="flex flex-col items-center gap-1 bg-white px-4 pb-8 pt-6 text-center text-brown lg:px-6 lg:pb-10 lg:pt-8"
            style={{ clipPath: badgeClip }}
          >
            <p className="font-serif-tc text-xl font-bold leading-tight tracking-wide lg:text-2xl">
              世界
            </p>
            <p className="font-serif-tc text-xl font-bold leading-tight tracking-wide lg:text-2xl">
              奇觀
            </p>
            <p className="mt-1 text-[11px] italic tracking-widest text-brown-soft lg:text-xs">
              Aesthetic Expedition
            </p>
            <p className="text-[11px] tracking-widest text-brown-soft lg:text-xs">
              美學遠征隊
            </p>
            <div className="skeleton-shimmer mt-2 h-8 w-16 rounded" />
          </div>
        </div>

        <div className="flex flex-col gap-2 px-3 lg:px-4">
          <div
            className="flex items-center gap-2 bg-gold-dark px-3.5 py-2.5 text-left text-white shadow-md"
            style={{ clipPath: plaqueClip }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-6h4v6" />
            </svg>
            <span className="font-serif-tc text-xs font-bold lg:text-sm">文明總覽</span>
            <span className="skeleton-shimmer ml-auto h-3 w-4 rounded" />
          </div>

          <div
            className="flex items-center gap-2 border-y border-border-gold bg-white px-3.5 py-2.5 text-left text-brown-soft/70"
            style={{ clipPath: plaqueClip }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
              <path d="M6 21V11M18 21V11M4 21h16" />
            </svg>
            <span className="font-serif-tc text-xs font-medium lg:text-sm">修道院總覽</span>
            <span className="skeleton-shimmer ml-auto h-3 w-4 rounded" />
          </div>
        </div>
      </aside>

      {/* 右側內容 */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0 p-4 pb-0 md:p-6 md:pb-0">
          <header className="border-y-8 border-double border-gold-dark bg-white px-4 py-3 md:px-8 md:py-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
                文明總覽
              </h1>
              <p className="text-xs italic tracking-wide text-brown-soft md:text-sm">
                AoE II World Wonders
              </p>
            </div>
          </header>

          <div className="flex items-center justify-between gap-3 bg-parchment py-3">
            <div className="skeleton-shimmer h-4 w-16 rounded" />
            <div className="flex items-center gap-2">
              <div className="skeleton-shimmer h-8 w-16 rounded" />
              <div className="skeleton-shimmer h-8 w-20 rounded" />
              <div className="skeleton-shimmer h-8 w-8 rounded" />
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-4 md:p-6 md:pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {Array.from({ length: 15 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
