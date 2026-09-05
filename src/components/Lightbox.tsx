"use client";

import { useEffect, useState } from "react";

function ZoomIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M12.5 12.5 17 17" />
      <path d="M8.5 6.2v4.6M6.2 8.5h4.6" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

type Props = {
  alt: string;
  /** 縮圖觸發按鈕的完整 class（取代原本外層容器的 class，例如 aspect-[4/3]／border／overflow-hidden 都寫在這裡） */
  triggerClassName: string;
  /** 縮圖內容：小尺寸的圖片／地圖，可以連同浮水印徽章一起放進來 */
  children: React.ReactNode;
  /** 燈箱裡要放大顯示的內容；沒有提供就直接沿用 children */
  full?: React.ReactNode;
  /** 燈箱內容區的最大寬度 class，預設 max-w-5xl（適合大張照片），地圖之類較小的內容可以縮小 */
  fullMaxWidthClassName?: string;
};

// 共用的「點縮圖放大成全螢幕燈箱」邏輯：奇觀／城堡大圖、地圖、遊戲預覽圖／原型建築樣貌等
// 小卡都共用同一套開關／ESC 關閉／背景鎖捲動、並在開啟時於 body 標記 lightboxOpen，
// 讓鍵盤與滑動切換文明（KeyboardCivNav／SwipeCivNav）知道要先讓出手勢、避免誤觸換頁。
export default function Lightbox({
  alt,
  triggerClassName,
  children,
  full,
  fullMaxWidthClassName = "max-w-5xl",
}: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.dataset.lightboxOpen = "true";
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      delete document.body.dataset.lightboxOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`放大檢視：${alt}`}
        className={`group cursor-zoom-in appearance-none p-0 transition-transform duration-100 active:scale-[0.97] ${triggerClassName}`}
      >
        {children}
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border-gold bg-white/85 text-brown-soft opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <ZoomIcon className="h-3.5 w-3.5" />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="關閉放大檢視"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-colors duration-100 hover:bg-white/20 active:scale-90 active:bg-white/30 sm:right-6 sm:top-6"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
          <div
            className={`relative h-full max-h-[85vh] w-full ${fullMaxWidthClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {full ?? children}
          </div>
        </div>
      )}
    </>
  );
}
