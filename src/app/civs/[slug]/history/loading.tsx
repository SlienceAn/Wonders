// 奇觀歷史頁專屬 Suspense fallback，形狀對齊手機單欄版型（圖＋速覽＋正文），
// 跟 ../loading.tsx（遊戲資訊）區分開——兩個視角的版面性格不同，骨架也該不同。
export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5">
      <div className="skeleton-shimmer mx-auto h-7 w-48 rounded" />
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="skeleton-shimmer aspect-[4/3] w-full max-w-md rounded-lg" />
      </div>
      <div className="mx-auto grid w-full max-w-sm shrink-0 grid-cols-2 gap-3 sm:max-w-md">
        <div className="skeleton-shimmer aspect-[4/3] rounded" />
        <div className="skeleton-shimmer aspect-[4/3] rounded" />
      </div>
      <div className="mt-2 flex flex-col gap-2 border-t border-border-gold pt-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton-shimmer h-3.5 w-full rounded" />
        ))}
        <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
      </div>
    </div>
  );
}
