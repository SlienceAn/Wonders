// 編年史（Chronicles）系列文明跟正篇規則不同（例如城堡改叫「堡壘」），首頁卡片與
// 文明詳細頁標題旁都用同一款標籤區隔，讀者認得一次就知道全站哪裡有這個標記。
// 顏色刻意用青銅／橄欖綠，跟站上其餘元素的暖金棕色主色調明顯區分，但仍落在同一套
// 羊皮紙色階裡，不會顯得突兀。
export default function ChroniclesBadge({
  variant = "pill",
}: {
  /** corner：首頁卡片左上角的小角標；pill：詳細頁標題旁的膠囊標籤 */
  variant?: "corner" | "pill";
}) {
  if (variant === "corner") {
    return (
      <span
        aria-hidden
        className="absolute left-0 top-0 z-20 flex items-center gap-1 rounded-br-xl bg-[#5c6f5c] px-2.5 py-1 text-[10px] font-bold leading-none text-[#eef2ea]"
      >
        📜 編年史
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#5c6f5c] px-2.5 py-1 text-[11px] font-bold leading-none text-[#eef2ea]">
      📜 編年史
    </span>
  );
}
