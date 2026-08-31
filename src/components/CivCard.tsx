"use client";

import Link from "next/link";
import Image from "next/image";
import FadeImage from "@/components/FadeImage";
import VisitedStamp from "@/components/VisitedStamp";

type Props = {
  href: string;
  iconSrc: string | null;
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  watermarkSrc: string | null;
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
  priority = false,
}: Props) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-gold bg-white p-5 shadow-sm transition-colors duration-300 ease-out hover:border-gold-dark hover:bg-brown hover:shadow-lg"
    >
      {watermarkSrc && (
        <div className="absolute right-[-35px] top-3 z-10 flex h-[150px] w-[150px] items-center justify-center opacity-60 transition-opacity duration-300 ease-out group-hover:opacity-30 md:h-[200px] md:w-[200px]">
          <div className="relative h-full w-full">
            <Image
              src={watermarkSrc}
              alt=""
              fill
              className="object-contain"
              sizes="(max-width: 768px) 150px, 200px"
              priority={priority}
            />
          </div>
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="relative h-16 w-16 shrink-0">
          {iconSrc ? (
            <FadeImage
              src={iconSrc}
              alt={`${nameZh} ${nameEn}`}
              fill
              className="object-contain"
              sizes="64px"
            />
          ) : (
            <span className="text-5xl">{icon}</span>
          )}
        </div>
        <span className="mt-1 text-right text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
          {civType}
        </span>
      </div>

      <div className="mb-4 mt-4 relative z-10 flex flex-wrap items-baseline font-bold gap-x-1.5 pr-11">
        <span className="font-serif-tc text-lg font-bold text-brown transition-colors duration-300 ease-out group-hover:text-white">
          {nameZh}
        </span>
        <span className="text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
          {nameEn}
        </span>
      </div>

      <VisitedStamp nameEn={nameEn} />
    </Link>
  );
}
