"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

// 奇觀歷史頁的分頁列，跟 CastleResearch 那邊的 ViewTabs 同一套視覺語言，獨立一張卡片。
// 這裡固定 2xl+ 才出現，跟這個檢視原本手機/平板（單欄）vs 桌機（雙欄卡片）的分界一致。
// 「OO考究」永遠可以切換回去——每個文明都有城堡／堡壘資料，不像城堡那邊的奇觀歷史分頁
// 要看有沒有奇觀資料才顯示。
export default function HistoryViewTabs({
  buildingWord = "城堡",
}: {
  buildingWord?: string;
}) {
  const { setView } = useDetailView();
  return (
    // 寬度跟左邊側欄同寬（280px）；兩個分頁平分寬度。上下間距交給外層 leftCol 的 gap-4，
    // 這裡不再自己留 mb-4（否則跟 gap 疊加變兩倍）
    <div className="hidden 2xl:flex 2xl:w-[280px] 2xl:shrink-0 2xl:gap-1 2xl:rounded-xl 2xl:border 2xl:border-border-gold 2xl:bg-white 2xl:p-1 2xl:shadow-sm">
      <button
        type="button"
        onClick={() => setView("castle")}
        className="flex-1 rounded-lg px-5 py-2 text-center font-serif-tc text-sm font-black text-brown-soft transition-colors duration-100 hover:bg-parchment-panel active:scale-95"
      >
        {buildingWord}考究
      </button>
      <span className="flex-1 rounded-lg bg-gold-dark px-5 py-2 text-center font-serif-tc text-sm font-black text-white">
        奇觀歷史
      </span>
    </div>
  );
}
