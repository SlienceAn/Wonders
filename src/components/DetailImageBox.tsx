"use client";

import { useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";

type Props = {
  src: string | null;
  alt: string;
  icon: string;
  /** 奇觀歷史頁需要撐滿欄位高度當主視覺；遊戲資訊頁內容較短，維持固定比例就好，不撐滿高度留下空白 */
  stretch?: boolean;
  /** 三個視角各自是獨立子路由，同一時間只有一個會渲染，預設 false，只有呼叫端明確知道
   * 自己是該視角的主視覺時才打開 */
  priority?: boolean;
};

// 詳細頁單張圖片顯示框：奇觀歷史頁放奇觀圖，遊戲資訊頁放城堡圖，各自只顯示一張圖，
// 不再需要 WonderCastleViewer 原本的奇觀／城堡切換分頁邏輯。
// 圖片可點擊放大成全螢幕燈箱檢視細節（共用 Lightbox 元件）。
//
// stretch 模式下 2xl 的高度上限訂在 1000px：遊戲資訊頁（WonderCastleSwitch 用這個框）的
// 欄高現在由 CSS Grid 預設的 stretch 對齊跟著右欄文字內容走（civs/[slug]/page.tsx 的
// 5fr/5fr 網格），不同文明的文字長短不一，欄高也跟著變。1000px 正好是原圖的寬度（53 張
// 城堡圖的中位數 984），放大到這個尺寸不會有明顯失真；再高的欄位則交給 object-contain
// 置中，圖片下方留白屬預期行為，不用再為了吃滿整欄去放寬上限。
export default function DetailImageBox({ src, alt, icon, stretch = false, priority = false }: Props) {
  // 換文明／換奇觀城堡模式時 src 會變，但這個元件本身不會重新掛載（同一個位置只是換圖），
  // 要靠 src 變化手動重置「這張圖是否已經載入完成」，不然舊圖的 loaded 狀態會被誤套用到新圖上。
  // 用 render 期間比對＋setState 的寫法（React 官方建議的「依 prop 調整 state」模式），
  // 不用 useEffect：src 一變下一輪 render 就已經是 loaded=false，不會多閃一次舊圖。
  const [loaded, setLoaded] = useState(false);
  const [trackedSrc, setTrackedSrc] = useState(src);
  if (src !== trackedSrc) {
    setTrackedSrc(src);
    setLoaded(false);
  }

  return (
    <div
      className={`relative flex aspect-[4/3] max-h-[320px] min-h-0 w-full items-center justify-center bg-transparent sm:max-h-[380px] md:max-h-[460px] ${
        stretch ? "2xl:aspect-auto 2xl:h-full 2xl:max-h-[1000px]" : "2xl:max-h-[460px]"
      }`}
    >
      {src ? (
        <Lightbox
          alt={alt}
          triggerClassName="relative block h-full w-full"
          full={<Image src={src} alt={alt} fill className="object-contain" sizes="100vw" />}
        >
          {/* 圖片下載期間先鋪一層跟骨架屏同款的底紋，取代原本的透明空白，載完後淡出交給圖片 */}
          {!loaded && <div className="skeleton-shimmer absolute inset-0" aria-hidden />}
          <Image
            src={src}
            alt={alt}
            fill
            className={`object-contain object-center transition-opacity duration-300 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
            sizes="(min-width: 1024px) 60vw, 100vw"
            priority={priority}
            onLoad={() => setLoaded(true)}
          />
        </Lightbox>
      ) : (
        <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
      )}
    </div>
  );
}
