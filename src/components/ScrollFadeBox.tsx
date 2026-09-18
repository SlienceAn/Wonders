"use client";

import { useEffect, useRef, useState } from "react";

export default function ScrollFadeBox({
  children,
  className = "",
  hideFade = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** 奇觀歷史正文（lg+）改用章節導覽讓讀者知道還有多少內容，底部淡出遮罩反而在捲動
   * 途中蓋住文字，這裡關掉；其餘既有用法（城堡考究、遊戲資訊）維持原本的淡出提示 */
  hideFade?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [showFade, setShowFade] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updateFade = () => {
      const hasOverflow = el.scrollHeight > el.clientHeight + 1;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
      setShowFade(hasOverflow && !atBottom);
    };

    updateFade();
    el.addEventListener("scroll", updateFade);
    const resizeObserver = new ResizeObserver(updateFade);
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("scroll", updateFade);
      resizeObserver.disconnect();
    };
  }, [children]);

  return (
    <div className="relative h-full min-h-0 flex-1">
      <div ref={ref} className={`scroll-fade-box overflow-y-auto pr-2 ${className}`}>
        {children}
      </div>
      {showFade && !hideFade && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />
      )}
    </div>
  );
}
