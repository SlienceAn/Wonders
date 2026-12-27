"use client";

import { useState } from "react";
import DetailImageBox from "@/components/DetailImageBox";
import DetailEntryRow from "@/components/DetailEntryRow";

// 遊戲資訊頁的局部切換：奇觀／城堡兩張渲染圖各自只在遊戲裡用到，但讀者常常想順手對照
// 兩張圖長什麼樣子，不想為了看一眼奇觀圖就跳到另一個狀態、看完還要切回來。恢復成一個
// 局部開關，只管圖片框顯示哪一張，標題跟著換。下面的入口卡（閱讀考究／閱讀歷史）也
// 跟著這個開關走：城堡模式只顯示原型建築、奇觀模式只顯示奇觀歷史，同一時間只有一張，
// 不會讓讀者對著兩張卡疑惑現在看的到底是哪一個。
export default function WonderCastleSwitch({
  wonderSrc,
  wonderAlt,
  wonderLabel,
  wonderNames,
  castleSrc,
  castleAlt,
  castleLabel,
  castleNames,
  castleWord = "城堡",
  icon,
  castleHref,
  historyHref,
}: {
  wonderSrc: string | null;
  wonderAlt: string;
  /** 標題括號裡的奇觀名稱，沒有資料時留 null */
  wonderLabel: string | null;
  /** 奇觀歷史入口卡的名稱清單，沒有奇觀資料時留空陣列（不顯示入口卡） */
  wonderNames: { zh: string; en?: string }[];
  castleSrc: string | null;
  castleAlt: string;
  /** 標題括號裡的原型建築名稱，沒有資料時留 null */
  castleLabel: string | null;
  /** 原型建築入口卡的名稱清單 */
  castleNames: { zh: string; en?: string }[];
  /** 編年史文明的這座建築在遊戲中叫「堡壘」而非「城堡」，切換鈕跟標題都要跟著換 */
  castleWord?: string;
  icon: string;
  /** 「閱讀考究」入口卡連去的子路由 */
  castleHref: string;
  /** 「閱讀歷史」入口卡連去的子路由 */
  historyHref: string;
}) {
  const [mode, setMode] = useState<"wonder" | "castle">("castle");
  const label = mode === "wonder" ? wonderLabel : castleLabel;

  return (
    <>
      {/* 開關固定在左上角、跟標題同一列；右邊留一個等寬的空白欄位平衡，
          標題才會是整列的正中央，不會因為左邊多了開關而偏移 */}
      <div className="grid shrink-0 grid-cols-[50px_1fr_50px] items-center gap-2">
        <div role="tablist" className="flex flex-col items-center gap-0.5 rounded-2xl border border-border-gold bg-parchment-panel p-[3px]">
          {(["castle", "wonder"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`flex h-8 w-11 items-center justify-center rounded-[10px] font-sans-tc text-xs font-bold transition-colors duration-100 active:scale-95 ${
                mode === key ? "bg-gold-dark text-white active:opacity-80" : "text-brown-soft active:bg-white/60"
              }`}
            >
              {key === "wonder" ? "奇觀" : castleWord}
            </button>
          ))}
        </div>

        <h2 className="text-center font-sans-tc text-[26px] font-bold text-brown">
          {mode === "wonder" ? "奇觀" : castleWord}
          {label && <span className="ml-1.5 text-base font-bold text-gold-dark">（{label}）</span>}
        </h2>

        <div aria-hidden />
      </div>

      {/* 置中：圖框有高度上限，欄位比它高時剩餘空間平均分到上下，不會全部堆在圖片下方 */}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <DetailImageBox
          src={mode === "wonder" ? wonderSrc : castleSrc}
          alt={mode === "wonder" ? wonderAlt : castleAlt}
          icon={icon}
          stretch
          priority
        />
      </div>

      {mode === "castle" ? (
        <DetailEntryRow
          heading={castleNames.length > 0 ? "近似原型" : "原型尚無定論"}
          items={castleNames}
          buttonLabel="閱讀考究 →"
          href={castleHref}
        />
      ) : (
        wonderNames.length > 0 && (
          <DetailEntryRow heading="奇觀歷史" items={wonderNames} buttonLabel="閱讀歷史 →" href={historyHref} />
        )
      )}
    </>
  );
}
