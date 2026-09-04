"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  prevHref: string;
  nextHref: string;
};

const MIN_DISTANCE = 60;
const MAX_DURATION = 600;
const MAX_VERTICAL_RATIO = 0.5;

// 手機／平板：在內容區域左右滑動切換上一個／下一個文明，跟桌機版 KeyboardCivNav
// 共用同一套 sessionStorage 換頁方向邏輯，維持同樣的滑入動畫。放大檢視（DetailImageBox）
// 開啟時會在 body 標記 lightboxOpen，這裡直接略過，避免使用者滑動看圖時被誤判成換頁。
export default function SwipeCivNav({ prevHref, nextHref }: Props) {
  const router = useRouter();
  const start = useRef<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    function handleTouchStart(e: TouchEvent) {
      if (document.body.dataset.lightboxOpen === "true") {
        start.current = null;
        return;
      }
      const touch = e.touches[0];
      start.current = { x: touch.clientX, y: touch.clientY, t: Date.now() };
    }

    function handleTouchEnd(e: TouchEvent) {
      const origin = start.current;
      start.current = null;
      if (!origin || document.body.dataset.lightboxOpen === "true") return;

      const touch = e.changedTouches[0];
      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      const dt = Date.now() - origin.t;

      if (dt > MAX_DURATION) return;
      if (Math.abs(dx) < MIN_DISTANCE) return;
      if (Math.abs(dy) > Math.abs(dx) * MAX_VERTICAL_RATIO) return;

      const direction = dx > 0 ? "prev" : "next";
      const href = direction === "prev" ? prevHref : nextHref;
      try {
        sessionStorage.setItem("civNavDirection", direction);
      } catch {
        // sessionStorage unavailable (private mode etc.) — fall back to default animation
      }
      router.replace(href);
    }

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [prevHref, nextHref, router]);

  return null;
}
