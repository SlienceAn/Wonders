"use client";

import { useLayoutEffect, useRef, useState } from "react";

// overflow-hidden 只在換文明的滑入動畫播放期間需要（裁掉 translateX 那 28px 的位移，
// 避免瞬間出現水平捲軸）；動畫結束後就拿掉，不然裡面任何用 position:sticky 的元素
// （例如奇觀歷史頁的章節導覽側欄）會整個失效——sticky 的定位基準往上找到第一個
// overflow 不是 visible 的祖先就停了，動畫結束後這層還留著 overflow-hidden 的話，
// sticky 元素就卡住跟著頁面一起捲走，不會真的黏在頂端。
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [clipping, setClipping] = useState(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    try {
      const direction = sessionStorage.getItem("civNavDirection");
      sessionStorage.removeItem("civNavDirection");
      if (direction === "next") {
        el.classList.remove("animate-page-in");
        el.classList.add("animate-slide-in-right");
      } else if (direction === "prev") {
        el.classList.remove("animate-page-in");
        el.classList.add("animate-slide-in-left");
      }
    } catch {
      // sessionStorage unavailable — keep default fade-up
    }

    const stopClipping = () => setClipping(false);
    el.addEventListener("animationend", stopClipping);
    // 保險：萬一 animationend 沒觸發——瀏覽器怪癖、動畫被中途打斷，或設定了「減少
    // 動態效果」讓 CSS 直接把 animation 關掉（這種情況 animationend 永遠不會觸發）——
    // 動畫本身只有 320ms，留一點餘裕還是要解除裁切，不要讓 sticky 永遠失效
    const fallback = setTimeout(stopClipping, 500);
    return () => {
      el.removeEventListener("animationend", stopClipping);
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`animate-page-in relative flex min-h-0 flex-1 flex-col ${clipping ? "overflow-hidden" : ""}`}
    >
      {children}
    </div>
  );
}
