function TourIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 9a3 3 0 100-6 3 3 0 000 6zM6 8a2 2 0 11-4 0 2 2 0 014 0zM1.49 15.326a.78.78 0 01-.358-.442 3 3 0 014.308-3.516 6.484 6.484 0 00-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 01-2.07-.655zM16.44 15.98a4.97 4.97 0 002.07-.654.78.78 0 00.357-.442 3 3 0 00-4.308-3.517 6.484 6.484 0 011.907 3.96 2.32 2.32 0 01-.026.653zM18 8a2 2 0 11-4 0 2 2 0 014 0zM5.304 16.19a.844.844 0 01-.277-.71 5 5 0 019.947 0 .843.843 0 01-.277.71A6.975 6.975 0 0110 18a6.974 6.974 0 01-4.696-1.81z" />
    </svg>
  );
}

// 跟團功能尚未上線。原本它以一顆 opacity-40、cursor-not-allowed 的按鈕常駐在標題列工具列裡，
// 但低透明度＋不可點在使用者眼中等同「壞掉」或「我沒權限」，而唯一的說明放在 title 屬性裡，
// 觸控裝置永遠看不到（違反「預防錯誤」與「系統狀態可見性」）。
//
// 改成內容區的一則區塊，用文字明說「即將推出」而不是靠透明度暗示，也不再讓一個還沒上線的
// 功能長期佔用主操作列的位置。虛線外框沿用「這裡還沒有東西」的既有語彙。
export default function TourInfoPlaceholder() {
  return (
    <section>
      <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border-gold bg-parchment-panel px-3.5 py-3">
        <TourIcon className="h-[18px] w-[18px] shrink-0 text-brown-soft/50" />
        <span className="font-serif-tc text-sm font-bold text-brown-soft">跟團行程</span>
        <span className="ml-auto shrink-0 rounded-full bg-parchment-header px-2.5 py-0.5 font-serif-tc text-[11px] font-bold text-brown">
          即將推出
        </span>
      </div>
    </section>
  );
}
