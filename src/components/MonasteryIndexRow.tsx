import Image from "next/image";
import Link from "next/link";
import type { MonasteryGroup } from "@/lib/monasteries";

// 索引頁改成髮線分隔的清單列，不再是個別畫框的卡片：修道院模型不是特定文明持有，
// 這裡只呈現「這是哪棟建築」——編號、縮圖、建築名，讀起來像百科全書目錄而非文明名冊。
export default function MonasteryIndexRow({
  group,
  index,
}: {
  group: MonasteryGroup;
  index: number;
}) {
  return (
    <Link
      href={`/monasteries/${group.slug}`}
      className="group flex min-h-16 items-center gap-4 border-b border-border-gold px-1 py-4 transition-colors hover:bg-parchment-panel"
      style={{ breakInside: "avoid" }}
    >
      <span className="hidden w-6 shrink-0 font-serif-tc text-sm font-bold tabular-nums text-gold-dark sm:inline-block">
        {String(index + 1).padStart(2, "0")}
      </span>

      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_50%_42%,_var(--parchment)_0%,_#ecdfc2_68%,_var(--parchment-header)_100%)]">
        {group.imageSrc && (
          <Image
            src={group.imageSrc}
            alt=""
            fill
            className="object-contain p-1.5"
            sizes="56px"
          />
        )}
      </span>

      <span className="min-w-0 flex-1 truncate">
        <span className="block font-sans-tc text-base font-black text-brown transition-colors group-hover:text-gold-dark">
          {group.styleName}
        </span>
        <span className="block truncate font-mono text-[11px] text-brown-soft">{group.nameEn}</span>
      </span>

      <span className="hidden shrink-0 font-serif-tc text-sm font-bold text-gold-dark sm:inline-block">
        閱讀 →
      </span>
      <span aria-hidden className="shrink-0 text-xl font-bold text-gold-dark sm:hidden">
        ›
      </span>
    </Link>
  );
}
