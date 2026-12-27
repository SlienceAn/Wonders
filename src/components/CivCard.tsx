"use client";

import Link from "next/link";
import FadeImage from "@/components/FadeImage";
import VisitedStamp from "@/components/VisitedStamp";
import ChroniclesBadge from "@/components/ChroniclesBadge";
import { getCivTypeTags } from "@/lib/civMeta";

type Props = {
  href: string;
  iconSrc: string | null;
  icon: string;
  castleSrc: string | null;
  nameZh: string;
  nameEn: string;
  civType: string;
  /** 地區分類（civMeta 的 region 原始字串，例如「東非」），顯示在圖片下方的第一個 pill */
  region: string;
  /** 卡片差異化資訊：這個文明對應的奇觀名稱，沒有資料時不顯示這一行 */
  wonderName: string | null;
  isChronicles?: boolean;
  /** 第一張卡片通常是首頁的 LCP 元素，設 true 讓瀏覽器優先載入 */
  priority?: boolean;
};

// 卡片全尺寸統一為直式（以手機版為基準放大），不再分桌機／手機兩套排版。圖片區改放
// 城堡圖（16:10 裁切），文明圖示退到左上角小徽章；下方標題／地區分類／奇觀名稱依序
// 排列——奇觀名稱是本站的差異化資訊，原本的卡片沒露出，這裡補上後讀者掃過卡片就能
// 知道「這個文明對應哪座奇觀」，不用點進去才知道。
export default function CivCard({
  href,
  iconSrc,
  icon,
  castleSrc,
  nameZh,
  nameEn,
  civType,
  region,
  wonderName,
  isChronicles = false,
  priority = false,
}: Props) {
  const typeTags = getCivTypeTags(civType).slice(0, 2);

  return (
    <Link
      href={href}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-dark active:scale-[0.97] active:duration-75 ${
        isChronicles ? "border-[#9aab9a]" : "border-border-gold hover:border-gold-dark"
      }`}
    >
      {/* 圖片區外層不裁切（overflow visible）：已到訪印章要懸出圖片下緣疊在卡片 body 上，
          真正的裁切（圖片本身的縮放效果、圓角）收在內層的 aspect box 裡 */}
      <div className="relative shrink-0">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-parchment-panel">
          {castleSrc ? (
            <FadeImage
              src={castleSrc}
              alt={`${nameZh} ${nameEn} 城堡`}
              fill
              className="object-contain p-3 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw"
              priority={priority}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-5xl">{icon}</span>
          )}

          <span className="absolute left-2 top-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-white shadow-sm">
            {iconSrc ? (
              <FadeImage
                src={iconSrc}
                alt=""
                fill
                className="rounded-full object-contain p-1"
                sizes="40px"
              />
            ) : (
              <span className="text-lg">{icon}</span>
            )}
          </span>
        </div>

        {/* 懸出圖片下緣，疊在下方卡片 body 的留白上——父層不裁切，這張才不會被圖片
            自己的 overflow-hidden 切掉 */}
        <VisitedStamp nameEn={nameEn} variant="card" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:p-3.5">
        <p className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate font-serif-tc text-[17px] font-bold text-brown">
            {nameZh}
          </span>
          <span className="min-w-0 shrink truncate text-xs text-brown-soft">{nameEn}</span>
        </p>

        <div className="flex flex-wrap items-center gap-1">
          <span className="flex h-6 shrink-0 items-center rounded-full bg-parchment-header px-2.5 text-xs font-bold text-brown">
            {region}
          </span>
          {typeTags.map((tag) => (
            <span
              key={tag}
              className="flex h-6 shrink-0 items-center rounded-full bg-gold-light px-2.5 text-xs font-bold text-brown"
            >
              {tag}
            </span>
          ))}
          {isChronicles && <ChroniclesBadge />}
        </div>

        {wonderName && (
          <p className="mt-auto truncate text-sm text-brown-soft">
            奇觀：<span className="font-bold text-brown">{wonderName}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
