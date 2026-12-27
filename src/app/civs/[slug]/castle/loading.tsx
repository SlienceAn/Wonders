// 城堡考究頁專屬 Suspense fallback，形狀對齊側欄（模型圖＋原型清單）＋正文卡片
// 兩欄版型（lg+），跟 ../loading.tsx（遊戲資訊）、../history/loading.tsx（奇觀歷史）
// 都不同——三個視角各自獨立骨架，與版面同構。
export default function Loading() {
  return (
    <div className="lg:flex lg:items-start lg:gap-4 lg:bg-parchment-panel lg:p-6">
      <div className="hidden shrink-0 lg:block lg:w-[280px]">
        <div className="flex flex-col gap-4 rounded-xl border border-border-gold bg-white p-5 shadow-sm">
          <div className="skeleton-shimmer mx-auto h-6 w-32 rounded" />
          <div className="skeleton-shimmer h-[150px] w-full rounded" />
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="skeleton-shimmer h-10 w-full rounded" />
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[760px] px-4 pb-10 pt-6 sm:px-7 sm:pt-7 lg:mx-0 lg:min-w-0 lg:flex-1 lg:max-w-none lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-10 lg:shadow-sm">
        <div className="skeleton-shimmer mb-4 h-8 w-64 rounded" />
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton-shimmer h-3.5 w-full rounded" />
          ))}
          <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
        </div>
      </div>
    </div>
  );
}
