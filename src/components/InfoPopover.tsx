"use client";

import { useEffect, useState } from "react";

// 獨特單位／科技名稱旁的歷史考據彈窗：內容是一整段文字，清單卡本身放不下，
// 跟 Lightbox（點圖放大）共用同一套開關／ESC 關閉／背景鎖捲動邏輯，也一樣在開啟時於
// body 標記 lightboxOpen，讓鍵盤與滑動切換文明（KeyboardCivNav／SwipeCivNav）知道要
// 先讓出手勢，避免使用者關彈窗時被誤判成換頁。
// 觸發區用名稱本身（trigger），不是額外一顆小圖示按鈕——點擊範圍從 18px 小圓放大成整串
// 名稱文字，好點很多；再點一次名稱可以直接關閉（開關邏輯），不用特地去點 ✕。
export default function InfoPopover({
  label,
  title,
  trigger,
  triggerClassName,
  children,
}: {
  /** 觸發按鈕的無障礙標籤 */
  label: string;
  title: string;
  /** 觸發區顯示的內容（例如單位／科技名稱），取代原本固定的「i」圖示 */
  trigger: React.ReactNode;
  triggerClassName?: string;
  children: React.ReactNode;
}) {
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
        onClick={() => setOpen((o) => !o)}
        aria-label={label}
        aria-expanded={open}
        className={`cursor-pointer ${triggerClassName ?? ""}`}
      >
        {trigger}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            className="relative max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border-gold bg-parchment-panel p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2.5 flex items-start justify-between gap-3">
              <p className="font-serif-tc text-base font-black text-brown">{title}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="關閉"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-brown-soft transition-colors duration-100 hover:bg-white/60 active:scale-90"
              >
                ✕
              </button>
            </div>
            <p className="text-justify text-[15px] leading-relaxed text-brown-soft">{children}</p>
          </div>
        </div>
      )}
    </>
  );
}
