"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/civMeta";

// 桌機版（md+）底部收尾：原本白卡片結束後直接是頁面留白，有使用者反應會覺得「沒有
// footer、白底連貫到底」很突兀。這裡跟頁面同一片羊皮紙底，用一條細金虛線收尾，
// 不另外疊一塊白卡片。手機／平板已經有固定在畫面底部的 DetailBottomBar，
// 這裡只在 md+ 顯示，避免兩套底部列同時出現。
export default function DetailFooter({
  nameEn,
  civNames,
}: {
  nameEn: string;
  civNames: string[];
}) {
  const router = useRouter();

  const handleRandomExplore = () => {
    const pool = civNames.filter((name) => name !== nameEn);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? civNames[0];
    if (pick) router.push(`/civs/${slugify(pick)}`);
  };

  return (
    <div className="hidden md:block">
      <div className="mx-auto flex w-full flex-col items-center gap-2.5 border-t border-dashed border-border-gold px-4 py-7 text-center md:w-[80%]">
        <p className="flex items-center gap-2 font-serif-tc text-sm font-black text-brown">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            className="h-4 w-4 text-gold-dark"
            aria-hidden
          >
            <path d="M10 2l2.2 5.6L18 9l-4.4 3.6L15 18l-5-3.2L5 18l1.4-5.4L2 9l5.8-1.4z" />
          </svg>
          世紀帝國 II 文明百科
        </p>
        <p className="flex items-center gap-3.5 font-serif-tc text-[13px] font-bold text-brown-soft">
          <Link href="/" className="transition-colors hover:text-gold-dark">
            首頁
          </Link>
          <span className="text-border-gold">·</span>
          <Link
            href="/monasteries/random"
            className="transition-colors hover:text-gold-dark"
          >
            修道院
          </Link>
          <span className="text-border-gold">·</span>
          <button
            type="button"
            onClick={handleRandomExplore}
            className="transition-colors hover:text-gold-dark"
          >
            隨機探索
          </button>
        </p>
        <p className="font-sans-tc text-[11.5px] text-brown-soft/70">
          內容整理自 Age of Empires Series Wiki，非官方粉絲網站
        </p>
      </div>
    </div>
  );
}
