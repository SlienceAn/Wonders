"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
  icon: string;
  /** 奇觀歷史頁需要撐滿欄位高度當主視覺；遊戲資訊頁內容較短，維持固定比例就好，不撐滿高度留下空白 */
  stretch?: boolean;
};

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

// 詳細頁單張圖片顯示框：奇觀歷史頁放奇觀圖，遊戲資訊頁放城堡圖，各自只顯示一張圖，
// 不再需要 WonderCastleViewer 原本的奇觀／城堡切換分頁邏輯。
// 圖片可點擊放大成全螢幕燈箱檢視細節；開啟時在 body 標記 lightboxOpen，讓鍵盤／滑動
// 切換文明的邏輯（KeyboardCivNav／SwipeCivNav）知道要先讓出手勢、避免誤觸換頁。
export default function DetailImageBox({ src, alt, icon, stretch = false }: Props) {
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
      <div
        className={`relative flex aspect-[4/3] max-h-[320px] min-h-0 w-full items-center justify-center bg-transparent sm:max-h-[380px] md:max-h-[460px] ${
          stretch ? "2xl:aspect-auto 2xl:h-full 2xl:max-h-[560px]" : "2xl:max-h-[460px]"
        }`}
      >
        {src ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`放大檢視：${alt}`}
            className="group relative block h-full w-full cursor-zoom-in appearance-none border-0 bg-transparent p-0"
          >
            <Image
              src={src}
              alt={alt}
              fill
              className="object-contain object-center"
              sizes="(min-width: 1024px) 60vw, 100vw"
              priority
            />
            <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border border-border-gold bg-white/85 text-brown-soft opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <ZoomIcon className="h-4 w-4" />
            </span>
          </button>
        ) : (
          <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
        )}
      </div>

      {open && src && (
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
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
          <div
            className="relative h-full max-h-[85vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image src={src} alt={alt} fill className="object-contain" sizes="100vw" />
          </div>
        </div>
      )}
    </>
  );
}
