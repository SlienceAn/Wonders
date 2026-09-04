import Image from "next/image";
import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";
import { slugify } from "@/lib/civMeta";
import FadeImage from "@/components/FadeImage";
import IconTooltip from "@/components/IconTooltip";

const MAX_AVATARS = 6;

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

// 修道院總覽的清單列：共用風格與限定風格（僅 1 個文明）套用同一套骨架——縮圖／標題／
// 徽章／說明／文明列，只靠徽章文字（N 文明共用／限定）分辨差異，不再是兩套版面邏輯
// （一致性與標準）。縮圖尺寸固定，不再依文明數量分級縮放，份量改由徽章直接寫出精確
// 數字（系統狀態可見性）。整份清單由外層容器（見 HomeContent）用分隔線相連，
// 這裡只負責單一列的內容。
export default function MonasteryRow({ group }: { group: MonasteryGroup }) {
  const isExclusive = group.civs.length <= 1;
  const soleCiv = group.civs[0] ?? null;
  const shownCivs = group.civs.slice(0, MAX_AVATARS);
  const overflowCount = group.civs.length - shownCivs.length;

  return (
    <div className="flex gap-3.5 border-b border-parchment py-4 last:border-b-0">
      <div className="relative h-[58px] w-[58px] shrink-0 overflow-hidden rounded-lg bg-parchment-panel">
        {group.imageSrc ? (
          <FadeImage
            src={group.imageSrc}
            alt={group.styleName}
            fill
            className="object-contain p-1.5"
            sizes="58px"
          />
        ) : (
          <FallbackIcon className="h-[58%] w-[58%] text-gold-dark opacity-85" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="font-serif-tc text-[14.5px] font-black text-brown">
            {group.styleName}
          </h3>
          {isExclusive ? (
            <span className="rounded-full bg-brown px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
              限定
            </span>
          ) : (
            <span className="rounded-full border border-border-gold bg-parchment-header px-2 py-0.5 text-[10px] font-bold text-brown-soft">
              {group.civs.length} 文明共用
            </span>
          )}
        </div>

        {group.description && (
          <p className="mt-1 text-xs leading-relaxed text-brown-soft">
            {group.description}
          </p>
        )}

        {isExclusive ? (
          soleCiv ? (
            <Link
              href={`/civs/${slugify(soleCiv.nameEn)}`}
              className="mt-1.5 flex w-fit items-center gap-1.5 text-xs font-bold text-gold-dark hover:underline"
            >
              <span className="relative block h-5 w-5 shrink-0 overflow-hidden rounded-full border-2 border-white bg-parchment-header shadow-sm">
                {soleCiv.iconSrc ? (
                  <Image
                    src={soleCiv.iconSrc}
                    alt={soleCiv.nameZh}
                    width={20}
                    height={20}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-[8px] font-bold text-brown-soft">
                    {soleCiv.nameEn.slice(0, 1)}
                  </span>
                )}
              </span>
              {soleCiv.nameZh} 專屬
            </Link>
          ) : (
            <p className="mt-1.5 text-xs font-bold text-gold-dark">所屬文明尚未整理</p>
          )
        ) : (
          group.civs.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center">
              {shownCivs.map((civ) => (
                <IconTooltip key={civ.nameEn} label={`${civ.nameZh} ${civ.nameEn}`}>
                  <Link
                    href={`/civs/${slugify(civ.nameEn)}`}
                    className="relative -ml-1.5 block h-5 w-5 shrink-0 overflow-hidden rounded-full border-2 border-white bg-parchment-header shadow-sm transition-transform first:ml-0 hover:z-10 hover:scale-125"
                  >
                    {civ.iconSrc ? (
                      <Image
                        src={civ.iconSrc}
                        alt={`${civ.nameZh} ${civ.nameEn}`}
                        width={20}
                        height={20}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-[8px] font-bold text-brown-soft">
                        {civ.nameEn.slice(0, 1)}
                      </span>
                    )}
                  </Link>
                </IconTooltip>
              ))}
              {overflowCount > 0 && (
                <span className="relative -ml-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-white bg-brown-soft text-[8.5px] font-bold text-white shadow-sm">
                  +{overflowCount}
                </span>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
