"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";
import { slugify } from "@/lib/civMeta";
import FadeImage from "@/components/FadeImage";

function FallbackIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
      <path d="M6 21V11M18 21V11M4 21h16" />
    </svg>
  );
}

function PaneCaption({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute left-2 top-2 z-10 rounded bg-parchment-panel/90 px-2 py-0.5 font-serif-tc text-xs font-bold tracking-wide text-brown-soft">
      {children}
    </span>
  );
}

// 修道院總覽的一張風格卡。原本是 58px 縮圖＋文字的清單列，排在 CSS 多欄容器裡：
// 多欄只能貪婪地把項目往第一欄塞、無法回頭平衡，實測 1600px 下左欄 762px、右欄 678px，
// 差了 84px，而且說明加長後落差會等比放大。改成卡片放進真 grid，同一列自動等高。
//
// 卡片頂部是圖位：有現實建築照片時左右並排成「遊戲↔現實」對照，沒有時模型獨佔整條
// （比例換算過，兩種狀態的高度一樣）。照片放進 public/images/civs/monastery_real/
// 就直接生效，不需要再改版面。
//
// 共用文明改成帶名稱的膠囊並全部列出：先前疊圖顯示且超過 6 個就收成「+2」，但這一頁
// 要回答的正是「哪些文明共用這個風格」，藏起來等於答不了自己的問題。
export default function MonasteryCard({ group }: { group: MonasteryGroup }) {
  const isExclusive = group.civs.length <= 1;
  const textRef = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const measure = useCallback(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    setClipped(el.scrollHeight - el.clientHeight > 1);
  }, [expanded]);

  // 用 ResizeObserver 而不是掛載時量一次：中文網頁字型載入前後行高不同，只量一次會
  // 拿到字型載入前的版面（跟 CastlePrototypeBlock 踩過的是同一個坑）
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-gold bg-white p-3.5 lg:flex-row lg:gap-4">
      {/* 遊戲模型跟實景照原本是被一條 1px 金線硬接在一起的，看起來很硬：去背的等距模型浮在
          留白裡，旁邊卻是滿版到邊的寫實照片，兩種視覺語言中間只隔一條線。改成兩塊各自獨立的
          圓角圖、中間留 14px 白——沒有接縫就沒有接縫問題，而且照片一格都不用犧牲。

          圖位高度改成固定 200px，不再用寬高比：比例定高的話卡片一寬圖位就跟著長高，
          但模型不會跟著變大——1920px 螢幕上量到圖位 337px、模型只佔得住中間 337px，
          62% 是空的。固定高度之後卡片寬度再也不會把圖位撐高，有照片和沒照片的風格
          也天然同高。 */}
      <div
        className={`grid h-[190px] shrink-0 gap-3.5 lg:h-[200px] lg:w-[380px] lg:self-start ${
          group.realImageSrc ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {/* 模型格不填底色：去背圖本來就該直接浮在卡片的白底上，墊一層米色反而多出一個
            方框，跟旁邊滿版的照片一起看更像兩塊拼上去的東西 */}
        <div className="relative overflow-hidden rounded-lg border border-border-gold">
          {group.realImageSrc && <PaneCaption>遊戲模型</PaneCaption>}
          {group.imageSrc ? (
            <FadeImage
              src={group.imageSrc}
              alt={`${group.styleName}修道院模型`}
              fill
              className="object-contain p-2"
              sizes="(min-width: 1280px) 440px, 90vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <FallbackIcon className="h-8 w-8 text-gold-dark opacity-80" />
            </div>
          )}
        </div>

        {group.realImageSrc && (
          <div className="relative overflow-hidden rounded-lg border border-border-gold bg-parchment-panel">
            {/* 知道建築名稱時圖說就直接寫名稱，比泛稱「現實建築」有用 */}
            <PaneCaption>{group.realBuilding?.name.split(" ")[0] ?? "現實建築"}</PaneCaption>
            <FadeImage
              src={group.realImageSrc}
              alt={group.realBuilding?.name ?? `${group.styleName}的現實原型建築`}
              fill
              className="object-cover brightness-[1.02] contrast-[.96] saturate-[.78]"
              sizes="(min-width: 1280px) 220px, 45vw"
            />
            {/* 羊皮紙暖色罩：實景照的色溫（這張是夕陽橘紫）跟遊戲模型的冷灰石色差一整級，
                降飽和再罩一層站上的 parchment-header multiply，兩張圖才像同一個世界的東西 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-parchment-header opacity-[.22] mix-blend-multiply"
            />
          </div>
        )}
      </div>

      {/* 右欄：標題、說明、共用文明。lg 以下這一欄就直接接在圖位下面，回到直式卡片——
          寬度不夠時硬排橫式，文字欄會窄到一行只剩二十個字 */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif-tc text-lg font-black text-brown">{group.styleName}</h3>
          {isExclusive ? (
            <span className="rounded-full bg-brown px-2.5 py-0.5 font-serif-tc text-xs font-bold tracking-wide text-white">
              文明限定
            </span>
          ) : (
            <span className="rounded-full bg-gold-dark px-2.5 py-0.5 font-serif-tc text-xs font-bold text-white">
              {group.civs.length} 文明共用
            </span>
          )}
        </div>

        {(group.description || group.realBuilding) && (
          <>
            {/* 設計考據與現實建築科普放同一個裁切容器，共用一顆「展開全文」，
                不會出現兩顆各自展開的按鈕 */}
            {/* 裁切用 max-height 而不是 line-clamp：line-clamp 會把元素改成 -webkit-box，
                跟這裡的 flex 直排衝突，兩段文字會疊在一起。
                130px＝五行內文（16px 字、26px 行高），字級從 12.5px 拉到跟詳細頁一樣的 16px
                之後，原本的 84px 只剩三行且會攔腰切在字中間，所以一起重算 */}
            <div
              ref={textRef}
              className={`relative flex flex-col gap-2 ${
                expanded ? "" : "max-h-[130px] overflow-hidden"
              }`}
            >
              {group.description && (
                <p className="font-sans-tc text-base leading-relaxed text-brown-soft">{group.description}</p>
              )}
              {group.realBuilding && (
                <div className="flex flex-col gap-1">
                  <p className="flex items-center gap-1.5 font-serif-tc text-base font-black text-brown">
                    <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
                    {group.realBuilding.name}
                  </p>
                  <p className="font-sans-tc text-base leading-relaxed text-brown-soft">
                    {group.realBuilding.note}
                  </p>
                </div>
              )}
              {/* 裁切線不會剛好落在行與行之間，補一段白色漸層讓最後那行淡出，
                  不然會看到一條被切一半的字 */}
              {clipped && !expanded && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white to-transparent"
                />
              )}
            </div>
            {clipped && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="-mt-1 self-start font-serif-tc text-sm font-bold text-gold-dark underline decoration-border-gold underline-offset-4 transition-colors hover:decoration-gold-dark"
              >
                {expanded ? "收合" : "展開全文"}
              </button>
            )}
          </>
        )}

        {/* mt-auto 讓文明區貼齊卡片底部，同一列兩張卡的文明清單起始線因此對齊 */}
        <div className="mt-auto flex flex-col gap-1.5 pt-0.5">
          <p className="flex items-center gap-1.5 font-serif-tc text-base font-black text-brown">
            <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
            {isExclusive ? "專屬文明" : "共用文明"}
          </p>
          {group.civs.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {group.civs.map((civ) => (
                <Link
                  key={civ.nameEn}
                  href={`/civs/${slugify(civ.nameEn)}`}
                  title={`${civ.nameZh} ${civ.nameEn}`}
                  className="flex items-center gap-1.5 rounded-full border border-border-gold bg-parchment-panel py-1 pl-1 pr-3 font-serif-tc text-sm text-brown transition-colors hover:border-gold-dark hover:text-gold-dark"
                >
                  <span className="relative block h-5 w-5 shrink-0 overflow-hidden rounded-full bg-parchment-header">
                    {civ.iconSrc ? (
                      <Image
                        src={civ.iconSrc}
                        alt=""
                        width={20}
                        height={20}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-brown-soft">
                        {civ.nameEn.slice(0, 1)}
                      </span>
                    )}
                  </span>
                  {civ.nameZh}
                </Link>
              ))}
            </div>
          ) : (
            <p className="font-sans-tc text-sm text-brown-soft">所屬文明尚未整理</p>
          )}
        </div>
      </div>
    </div>
  );
}
