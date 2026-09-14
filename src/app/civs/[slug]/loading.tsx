// civs/[slug] 專屬 Suspense fallback：只套用在文明詳細頁，不會波及首頁（首頁的 loading.tsx
// 在 app/(home)/ 路由群組底下，範圍互不重疊）。版面照抄詳細頁殼層（外層寬度、白卡邊框、
// DetailViewSwitch 的 sticky 標題列、infoContent 的 5fr/5fr 網格），內容全部換成骨架
// 閃爍色塊——形狀跟真實內容對不上，切換瞬間畫面會整個跳動，看起來就像「擠成一坨」。
export default function Loading() {
  return (
    <div className="min-h-screen bg-parchment bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
      <div className="relative mx-auto w-full md:w-[80%] 2xl:h-full 2xl:w-[80%]">
        <div className="relative flex flex-col border border-border-gold bg-white shadow-sm xl:h-full">
          {/* 標題列：對齊 DetailViewSwitch 的 sticky header（遊戲資訊頁狀態，無分頁列） */}
          <div className="border-b border-border-gold bg-white">
            {/* 手機：名稱／類型跟右側鈕同一行 */}
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:hidden">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="skeleton-shimmer h-5 w-32 rounded" />
                <div className="skeleton-shimmer h-2.5 w-16 rounded" />
              </div>
            </div>

            {/* 平板／桌機：左群組回首頁＋分隔線＋文明名稱，右群組已到訪鈕 */}
            <div className="hidden items-center justify-between gap-3 px-8 py-4 sm:flex sm:flex-wrap">
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden shrink-0 items-center gap-3 md:flex">
                  <div className="skeleton-shimmer h-11 w-[104px] rounded-full" />
                  <div className="h-[26px] w-px shrink-0 bg-border-gold" aria-hidden />
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="skeleton-shimmer h-6 w-40 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-20 rounded" />
                </div>
              </div>
              <div className="hidden md:block">
                <div className="skeleton-shimmer h-11 w-[122px] rounded-full" />
              </div>
            </div>
          </div>

          {/* 遊戲資訊頁（infoContent）：左欄奇觀/城堡切換＋大圖，右欄文明資訊卡 */}
          <div className="grid grid-cols-1 2xl:min-h-0 2xl:flex-1 2xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]">
            <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full">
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

            <div className="relative flex min-w-0 flex-col border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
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
        </div>

        {/* 手機版底部留白：避開下方固定翻頁列的高度 */}
        <div className="h-[76px] shrink-0 md:hidden" aria-hidden />

        {/* 手機版底部固定翻頁列骨架：跟 DetailBottomBar 一樣是 5 個等寬按鈕，形狀要對得上，
            不然資料到位的瞬間骨架會跳成完全不同的排版 */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border-gold bg-parchment-header shadow-[0_-4px_14px_rgba(74,53,32,0.15)] md:hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex w-1/5 flex-col items-center justify-center gap-1.5 py-3.5">
              <div className="skeleton-shimmer h-5 w-5 rounded" />
              <div className="skeleton-shimmer h-2.5 w-8 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
