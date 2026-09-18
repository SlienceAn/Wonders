"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

// 奇觀歷史頁的分頁列，跟 CastleResearch 那邊的 ViewTabs 同一套視覺語言，獨立一張卡片。
// lg+ 才出現，跟這個檢視版面手機（單欄）vs 平板／桌機（側欄＋正文）的分界一致——平板、
// 桌機兩種側欄排法（橫向三卡／直向窄欄）都用得到這顆分頁列，寬度固定 280px 不隨版型變。
// 「OO考究」永遠可以切換回去——每個文明都有城堡／堡壘資料，不像城堡那邊的奇觀歷史分頁
// 要看有沒有奇觀資料才顯示。
export default function HistoryViewTabs({
  buildingWord = "城堡",
}: {
  buildingWord?: string;
}) {
  const { setView } = useDetailView();
  return (
    // 寬度跟桌機版側欄同寬（280px），平板版側欄雖然是橫向三卡，分頁列還是維持同一個寬度，
    // 貼在整排卡片的左上角。上下間距交給外層的 gap-4，這裡不再自己留 mb-4
    <div className="hidden lg:flex lg:w-[280px] lg:shrink-0 lg:gap-1 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-1 lg:shadow-sm">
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
