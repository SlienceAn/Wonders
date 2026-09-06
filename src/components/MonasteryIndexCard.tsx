import Image from "next/image";
import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";

// 索引頁的卡片。整張就是一個連結，所以文明只放圖徽不放連結——卡片裡再包連結是無效的
// HTML（a 不能巢狀），而且點擊目標互相打架。要點進個別文明請到文章頁，那裡每個文明
// 都是獨立的入口。
export default function MonasteryIndexCard({ group }: { group: MonasteryGroup }) {
  return (
    <Link
      href={`/monasteries/${group.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-border-gold bg-white p-3.5 transition-colors hover:border-gold-dark lg:flex-row lg:gap-4"
    >
      <div className="relative h-[150px] shrink-0 overflow-hidden rounded-lg border border-border-gold lg:h-[160px] lg:w-[240px]">
        {group.imageSrc ? (
          <Image
            src={group.imageSrc}
            alt=""
            fill
            className="object-contain p-2"
            sizes="(min-width: 1024px) 240px, 90vw"
          />
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-serif-tc text-lg font-black text-brown transition-colors group-hover:text-gold-dark">
            {group.styleName}
          </h3>
          {group.civs.length <= 1 ? (
            <span className="rounded-full bg-brown px-2.5 py-0.5 font-serif-tc text-xs font-bold tracking-wide text-white">
              文明限定
            </span>
          ) : (
            <span className="rounded-full bg-gold-dark px-2.5 py-0.5 font-serif-tc text-xs font-bold text-white">
              {group.civs.length} 文明共用
            </span>
          )}
          {group.realBuilding && (
            <span className="rounded-full border border-border-gold px-2.5 py-0.5 font-serif-tc text-xs font-bold text-gold-dark">
              有現實原型
            </span>
          )}
        </div>

        {group.description && (
          /* 索引只給兩行摘要，讀完整段是文章頁的事——這裡再放展開鈕，等於把文章塞回索引 */
          <p className="line-clamp-2 font-sans-tc text-[15px] leading-relaxed text-brown-soft">
            {group.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          {group.civs.map((civ) => (
            <span
              key={civ.nameEn}
              title={`${civ.nameZh} ${civ.nameEn}`}
              className="relative block h-6 w-6 shrink-0 overflow-hidden rounded-full bg-parchment-header"
            >
              {civ.iconSrc ? (
                <Image
                  src={civ.iconSrc}
                  alt={civ.nameZh}
                  width={24}
                  height={24}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-brown-soft">
                  {civ.nameEn.slice(0, 1)}
                </span>
              )}
            </span>
          ))}
          <span className="ml-auto font-serif-tc text-[13px] font-bold text-gold-dark">
            閱讀 →
          </span>
        </div>
      </div>
    </Link>
  );
}
