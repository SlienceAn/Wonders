"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";

function PhotoPlaceholderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" />
      <path d="M4 20l16-15" />
    </svg>
  );
}

// 城堡下方滿寬區塊：原型建築真實照片＋名稱＋說明文字。手機版圖片在上維持全寬不裁切，
// 桌機／平板改成左右並排（不是桌機版縮小塞進手機，是針對窄螢幕重新設計的排版）。
//
// sm 以上固定 200px 高。先前卡片高度由內容決定，實測從 141px 到 321px、差 2.3 倍，而且
// 照片容器的 aspect-[4/3] 會被 flex 預設的 align-items:stretch 覆蓋掉——照片高度其實是由
// 旁邊那段考據有多長決定的，4:3 被拉成 1:1.7。更麻煩的是 2xl 版面下這塊是 shrink-0、
// 上方城堡渲染圖是 flex-1，考據寫越長城堡圖被壓越小（實測差到 29%）。固定高度後三個症狀
// 一起解決：照片每個文明一樣大，城堡圖拿到的空間也一致。
//
// 建築名稱維持每筆一列（多原型文明要能一眼數出幾座），考據文字則吃剩下的空間並在超出時
// 裁切——名稱多的文明考據可見行數自然較少，但卡片高度不變。裁掉的部分用「展開全文」帶出，
// 全文一律留在 DOM 裡，螢幕閱讀器與搜尋引擎讀得到。手機版縱向堆疊、頁面本來就捲動，
// 不固定高度也不裁字。
export default function CastlePrototypeBlock({
  photo,
  names,
  reference,
  alt,
}: {
  photo: string | null;
  names: string[];
  reference?: string;
  alt: string;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);
  const [avail, setAvail] = useState(0);
  const [expanded, setExpanded] = useState(false);

  // 手機版沒有裁切（沒有固定高度），量到的 scrollHeight 會等於 clientHeight，
  // 自然不會出現展開鈕，不需要另外判斷斷點。
  // avail 只是記錄可見高度，不影響版面，所以不會跟 measure 互相觸發。
  const measure = useCallback(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    setClipped(el.scrollHeight - el.clientHeight > 1);
    setAvail(el.clientHeight);
  }, [expanded]);

  // 用 ResizeObserver 而不是只在掛載時量一次加 resize 監聽：中文網頁字型（Noto Sans TC）
  // 載入前後的字高不同，名稱清單會變高、擠掉考據文字的可見空間。只量一次會拿到字型載入前
  // 的數值，於是四座原型的緬甸誤判成還有兩行空間而蓋上漸層，實際只剩一行、整行被糊掉。
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div
      className={`flex w-full shrink-0 flex-col overflow-hidden rounded-lg border border-border-gold bg-parchment-panel sm:flex-row ${
        expanded ? "sm:h-auto sm:min-h-[200px]" : "sm:h-[200px]"
      }`}
    >
      <div className="relative aspect-[16/9] w-full shrink-0 sm:aspect-auto sm:h-full sm:w-[32%]">
        {photo ? (
          <Lightbox
            alt={alt}
            triggerClassName="relative block h-full w-full"
            full={<Image src={photo} alt={alt} fill className="object-contain" sizes="100vw" />}
            fullMaxWidthClassName="max-w-2xl"
          >
            <Image
              src={photo}
              alt={alt}
              fill
              className="object-cover"
              sizes="(min-width: 640px) 260px, 100vw"
            />
          </Lightbox>
        ) : (
          // 59 個文明只有 5 個有原型照片，這個狀態才是常態——用圖示加一行文字明說是資料
          // 未補，而不是留一大塊看起來像破圖的空框
          <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-parchment-panel">
            <PhotoPlaceholderIcon className="h-6 w-6 text-brown-soft/45" />
            <span className="text-[11px] text-brown-soft/70">尚無照片</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <p className="flex shrink-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-serif-tc text-sm font-bold text-brown sm:text-base">
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden className="inline-block h-3 w-[3px] shrink-0 rounded-sm bg-gold-dark" />
            原型建築
          </span>
          {names.length === 1 && (
            <span className="min-w-0 font-normal text-gold-dark">· {names[0]}</span>
          )}
        </p>

        {names.length > 1 && (
          <ul className="flex shrink-0 flex-col gap-0.5">
            {names.map((name) => (
              <li
                key={name}
                className="flex gap-1.5 font-serif-tc text-[13px] text-gold-dark sm:text-sm"
              >
                <span aria-hidden className="shrink-0 text-gold">
                  ·
                </span>
                <span className="min-w-0">{name}</span>
              </li>
            ))}
          </ul>
        )}

        {/* 考據文字吃剩下的空間；min-h-0 讓它在固定高度的 flex 欄裡真的會被裁切 */}
        <div
          ref={textRef}
          className={`relative min-h-0 flex-1 ${expanded ? "" : "overflow-hidden"}`}
        >
          <p className="text-[13px] leading-relaxed text-brown-soft sm:text-sm">
            {reference ?? "原型建築資料尚待考證。"}
          </p>
          {/* 原型建築多的文明（如緬甸有四座）名稱就吃掉大半空間，考據只剩一行——這時再蓋
              一層 24px 的漸層會把僅有的那行整個糊掉，反而像破圖。可見高度不足兩行就不加遮罩，
              單純截斷並交給下方的「展開全文」。 */}
          {clipped && !expanded && avail >= 40 && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-parchment-panel to-transparent"
            />
          )}
        </div>

        {clipped && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="shrink-0 self-start font-serif-tc text-xs font-bold text-gold-dark underline decoration-border-gold underline-offset-4 transition-colors hover:decoration-gold-dark"
          >
            {expanded ? "收合" : "展開全文"}
          </button>
        )}
      </div>
    </div>
  );
}
