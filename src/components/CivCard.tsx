"use client";

import Link from "next/link";
import FadeImage from "@/components/FadeImage";
import VisitedStamp from "@/components/VisitedStamp";
import ChroniclesBadge from "@/components/ChroniclesBadge";

type Props = {
  href: string;
  iconSrc: string | null;
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  watermarkSrc: string | null;
  isChronicles?: boolean;
  /** 第一張卡片通常是首頁的 LCP 元素，設 true 讓瀏覽器優先載入 */
  priority?: boolean;
};

export default function CivCard({
  href,
  iconSrc,
  icon,
  nameZh,
  nameEn,
  civType,
  watermarkSrc,
  isChronicles = false,
  priority = false,
}: Props) {
  return (
    <Link
      href={href}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white p-3 shadow-sm transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-out hover:bg-brown hover:shadow-lg active:scale-[0.97] active:duration-75 sm:p-5 ${
        isChronicles ? "border-[#9aab9a] hover:border-[#5c6f5c]" : "border-border-gold hover:border-gold-dark"
      }`}
    >
      {isChronicles && <ChroniclesBadge variant="corner" />}

      {watermarkSrc && (
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.28] transition-opacity duration-300 ease-out group-hover:opacity-[0.16] sm:inset-y-auto sm:left-auto sm:right-[-35px] sm:top-3 sm:flex sm:h-[150px] sm:w-[150px] sm:items-center sm:justify-center sm:opacity-30 md:h-[200px] md:w-[200px]">
          {/* eslint-disable-next-line @next/next/no-img-element -- 浮水印依原始比例縮放，寬度隨圖片自然延伸，用 plain img 才能撐開寬度，不像 next/image fill 需要固定容器比例 */}
          <img src={watermarkSrc} alt="" className="h-24 w-auto object-contain sm:h-full sm:w-full" />
        </div>
      )}

      {/* 手機兩欄版：置中堆疊排版，跟桌機的「圖徽在左、文明類型在右」列狀排版不同——
          窄卡片下改用置中的圖徽＋名稱＋類型徽章，是專門為窄卡片設計的排版，不是桌機版
          縮小塞進去的結果。中英文名稱同排顯示（跟桌機版一致），中文優先完整顯示，
          放不下時只截斷後面的英文。浮水印退到最底層當整張卡片的背景紋理，不再跟置底的
          類型徽章搶位置 */}
      <div className="relative z-10 flex flex-col items-center gap-1.5 text-center sm:hidden">
        <div className="relative h-12 w-12 shrink-0">
          {iconSrc ? (
            <FadeImage
              src={iconSrc}
              alt={`${nameZh} ${nameEn}`}
              fill
              className="object-contain"
              sizes="48px"
              priority={priority}
            />
          ) : (
            <span className="text-3xl">{icon}</span>
          )}
        </div>
        <div className="flex max-w-full items-baseline gap-x-1">
          <span className="shrink-0 font-serif-tc text-sm font-bold text-brown transition-colors duration-300 ease-out group-hover:text-white">
            {nameZh}
          </span>
          <span className="min-w-0 truncate text-[11px] text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
            {nameEn}
          </span>
        </div>
        <span className="text-balance rounded-full border border-border-gold bg-parchment-panel px-2 py-0.5 text-[9.5px] font-bold leading-tight text-brown-soft transition-colors duration-300 ease-out group-hover:border-white/40 group-hover:bg-transparent group-hover:text-white/80">
          {civType}
        </span>
      </div>

      {/* 桌機／平板：維持原本的列狀排版 */}
      <div className="relative z-10 hidden sm:block">
        <div className="flex items-start justify-between gap-2">
          <div className="relative h-20 w-20 shrink-0">
            {iconSrc ? (
              <FadeImage
                src={iconSrc}
                alt={`${nameZh} ${nameEn}`}
                fill
                className="object-contain"
                sizes="80px"
                priority={priority}
              />
            ) : (
              <span className="text-6xl">{icon}</span>
            )}
          </div>
          <span className="mt-1 text-right text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
            {civType}
          </span>
        </div>

        <div className="mb-4 mt-4 flex flex-wrap items-baseline font-bold gap-x-1.5 pr-11">
          <span className="font-serif-tc text-lg font-bold text-brown transition-colors duration-300 ease-out group-hover:text-white">
            {nameZh}
          </span>
          <span className="text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
            {nameEn}
          </span>
        </div>
      </div>

      <VisitedStamp nameEn={nameEn} />
    </Link>
  );
}
