"use client";

import { useState } from "react";
import DetailImageBox from "@/components/DetailImageBox";

// 遊戲資訊頁的局部切換：奇觀／城堡兩張渲染圖各自只在遊戲裡用到，但讀者常常想順手對照
// 兩張圖長什麼樣子，不想為了看一眼奇觀圖就跳到另一個狀態、看完還要切回來。恢復成一個
// 局部開關，只管圖片框顯示哪一張，標題跟著換；「閱讀考究／閱讀歷史」那兩張長文入口卡
// 維持在下面不受這個開關影響。
export default function WonderCastleSwitch({
  wonderSrc,
  wonderAlt,
  wonderLabel,
  castleSrc,
  castleAlt,
  castleLabel,
  icon,
}: {
  wonderSrc: string | null;
  wonderAlt: string;
  /** 標題括號裡的奇觀名稱，沒有資料時留 null */
  wonderLabel: string | null;
  castleSrc: string | null;
  castleAlt: string;
  /** 標題括號裡的原型建築名稱，沒有資料時留 null */
  castleLabel: string | null;
  icon: string;
}) {
  const [mode, setMode] = useState<"wonder" | "castle">("castle");
  const label = mode === "wonder" ? wonderLabel : castleLabel;

  return (
    <>
      <div className="flex shrink-0 justify-center">
        <div role="tablist" className="inline-flex items-center rounded-full border border-border-gold bg-parchment-panel p-1">
          {(["wonder", "castle"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`flex min-h-9 items-center rounded-full px-4 font-serif-tc text-[13px] font-bold transition-colors duration-100 active:scale-95 ${
                mode === key ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              {key === "wonder" ? "奇觀" : "城堡"}
            </button>
          ))}
        </div>
      </div>

      <h2 className="shrink-0 text-center font-serif-tc text-[26px] font-bold text-brown">
        {mode === "wonder" ? "奇觀" : "城堡"}
        {label && <span className="ml-1.5 text-base font-bold text-gold-dark">（{label}）</span>}
      </h2>

      {/* 置中：圖框有高度上限，欄位比它高時剩餘空間平均分到上下，不會全部堆在圖片下方 */}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <DetailImageBox
          src={mode === "wonder" ? wonderSrc : castleSrc}
          alt={mode === "wonder" ? wonderAlt : castleAlt}
          icon={icon}
          stretch
        />
      </div>
    </>
  );
}
