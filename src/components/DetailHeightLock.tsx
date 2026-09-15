"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

// 遊戲資訊／城堡考究維持原本 2xl+ 鎖死視窗高度＋卡片內部捲動的做法；奇觀歷史頁的
// 正文不再限制高度，文章多長就顯示多長，比一屏高就整頁自然往下捲（跟手機／平板現在
// 的行為一致），所以這層鎖定拿掉，讓文明詳細頁整個外層跟著切到自然高度。
export default function DetailHeightLock({
  children,
}: {
  children: React.ReactNode;
}) {
  const { view } = useDetailView();
  const locked = view !== "history";

  return (
    <div
      className={`min-h-screen ${locked ? "2xl:h-screen 2xl:overflow-hidden" : ""}`}
    >
      {children}
    </div>
  );
}
