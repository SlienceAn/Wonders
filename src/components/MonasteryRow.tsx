import Image from "next/image";
import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";
import { slugify } from "@/lib/civMeta";
import FadeImage from "@/components/FadeImage";
import IconTooltip from "@/components/IconTooltip";

// 縮圖／標題／數字的尺寸依共用文明數量分級，數量越多份量越重，
// 讓「熱門程度」直接靠版面大小傳達，不用額外解釋
function getTier(civCount: number) {
  if (civCount >= 7) {
    return {
      thumb: "h-28 w-28",
      title: "text-lg",
      count: "text-[34px]",
    };
  }
  if (civCount >= 5) {
    return {
      thumb: "h-24 w-24",
      title: "text-base",
      count: "text-3xl",
    };
  }
  if (civCount >= 3) {
    return {
      thumb: "h-[84px] w-[84px]",
      title: "text-[15px]",
      count: "text-2xl",
    };
  }
  return {
    thumb: "h-[72px] w-[72px]",
    title: "text-sm",
    count: "text-xl",
  };
}

export default function MonasteryRow({ group }: { group: MonasteryGroup }) {
  const tier = getTier(group.civs.length);

  return (
    <div className="flex items-center gap-5 rounded-2xl border border-border-gold bg-white p-3.5 pr-5 shadow-sm">
      <div
        className={`relative shrink-0 overflow-hidden rounded-xl bg-parchment-panel ${tier.thumb}`}
      >
        {group.imageSrc ? (
          <FadeImage
            src={group.imageSrc}
            alt={group.styleName}
            fill
            className="object-contain p-2"
            sizes="112px"
          />
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[58%] w-[58%] text-gold-dark opacity-85"
            aria-hidden
          >
            <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
            <path d="M6 21V11M18 21V11M4 21h16" />
          </svg>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className={`font-serif-tc font-bold text-brown ${tier.title}`}>
          {group.styleName}
        </p>
        {group.description && (
          <p className="mt-1 text-[13px] leading-relaxed text-brown-soft">
            {group.description}
          </p>
        )}

        {group.civs.length > 0 && (
          <div className="mt-2 flex items-center">
            {group.civs.map((civ) => (
              <IconTooltip key={civ.nameEn} label={`${civ.nameZh} ${civ.nameEn}`}>
                <Link
                  href={`/civs/${slugify(civ.nameEn)}`}
                  className="relative -ml-1.5 block h-6 w-6 shrink-0 overflow-hidden rounded-full border-2 border-white bg-parchment-header shadow-sm transition-transform first:ml-0 hover:z-10 hover:scale-125"
                >
                  {civ.iconSrc ? (
                    <Image
                      src={civ.iconSrc}
                      alt={`${civ.nameZh} ${civ.nameEn}`}
                      width={24}
                      height={24}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-brown-soft">
                      {civ.nameEn.slice(0, 1)}
                    </span>
                  )}
                </Link>
              </IconTooltip>
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0 border-l border-border-gold pl-4 text-center">
        <b className={`block font-serif-tc font-black leading-none text-gold-dark ${tier.count}`}>
          {group.civs.length}
        </b>
        <span className="mt-0.5 block text-[10.5px] text-brown-soft">文明共用</span>
      </div>
    </div>
  );
}
