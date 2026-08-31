import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";
import { slugify } from "@/lib/civMeta";
import FadeImage from "@/components/FadeImage";

// 只有 0～1 個文明使用的建築風格：全遊戲僅此一家，用「限定」角標獨立呈現，
// 版面比照展示品而非資料列表，凸顯稀有性
export default function MonasteryExclusiveCard({ group }: { group: MonasteryGroup }) {
  const civ = group.civs[0] ?? null;

  return (
    <div className="relative rounded-xl border border-gold bg-white p-3">
      <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-brown px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-white">
        限定
      </span>

      <div className="relative mb-2.5 flex h-[90px] items-center justify-center overflow-hidden rounded-lg bg-parchment-panel">
        {group.imageSrc ? (
          <FadeImage
            src={group.imageSrc}
            alt={group.styleName}
            fill
            className="object-contain p-2"
            sizes="200px"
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

      <p className="font-serif-tc text-sm font-bold text-brown">{group.styleName}</p>
      {civ ? (
        <Link
          href={`/civs/${slugify(civ.nameEn)}`}
          className="mb-1.5 mt-0.5 block text-[11px] font-semibold text-gold-dark hover:underline"
        >
          {civ.nameZh} 專屬
        </Link>
      ) : (
        <p className="mb-1.5 mt-0.5 text-[11px] font-semibold text-gold-dark">所屬文明尚未整理</p>
      )}
      {group.description && (
        <p className="text-[11.5px] leading-relaxed text-brown-soft">{group.description}</p>
      )}
    </div>
  );
}
