"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toggleVisited, useIsVisited } from "@/lib/visited";
import { slugify } from "@/lib/civMeta";

function FlagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <path d="M4 22V4" />
    </svg>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 9.5 10 3l7 6.5" />
      <path d="M5 8v8h10V8" />
    </svg>
  );
}

function MonasteryIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M10 2.5 6 6h8l-4-3.5Z" />
      <path d="M6 6v9M14 6v9M4 15h12" />
      <path d="M8.5 15v-4a1.5 1.5 0 0 1 3 0v4" />
    </svg>
  );
}

function TourIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 9a3 3 0 100-6 3 3 0 000 6zM6 8a2 2 0 11-4 0 2 2 0 014 0zM1.49 15.326a.78.78 0 01-.358-.442 3 3 0 014.308-3.516 6.484 6.484 0 00-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 01-2.07-.655zM16.44 15.98a4.97 4.97 0 002.07-.654.78.78 0 00.357-.442 3 3 0 00-4.308-3.517 6.484 6.484 0 011.907 3.96 2.32 2.32 0 01-.026.653zM18 8a2 2 0 11-4 0 2 2 0 014 0zM5.304 16.19a.844.844 0 01-.277-.71 5 5 0 019.947 0 .843.843 0 01-.277.71A6.975 6.975 0 0110 18a6.974 6.974 0 01-4.696-1.81z" />
    </svg>
  );
}

// 手機版文明詳細頁底部固定列：5 個等寬功能圖示。原本左右兩格是「上一個／下一個文明」，
// 跟內容區已經支援的左右滑動（SwipeCivNav）做的是同一件事，因此拿掉，改用畫面邊緣的
// 淡色箭頭（見 page.tsx 的 NavLink）維持可發現性。騰出的空間換成「隨機探索」（沿用
// 首頁同一個 🎲 功能與用語）跟「修道院」（直接跳去查看對應的建築風格），5 格平分寬度，
// 觸控面積比原本擠在中間 60% 裡的 3 格更大。
export default function DetailBottomBar({
  nameEn,
  civNames,
}: {
  nameEn: string;
  civNames: string[];
}) {
  const visited = useIsVisited(nameEn);
  const router = useRouter();

  const handleRandomExplore = () => {
    const pool = civNames.filter((name) => name !== nameEn);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? civNames[0];
    if (pick) router.push(`/civs/${slugify(pick)}`);
  };

  const handleGoToMonasteries = () => {
    try {
      sessionStorage.setItem("homeInitialView", "monasteries");
    } catch {
      // sessionStorage 不可用（如無痕模式）——首頁會照預設落在文明總覽
    }
    router.push("/");
  };

  return (
    <div className="flex w-full">
      <button
        type="button"
        onClick={() => toggleVisited(nameEn)}
        aria-pressed={visited}
        aria-label={visited ? "取消標記已到訪" : "標記已到訪"}
        className={`flex w-1/5 flex-col items-center justify-center gap-1.5 py-3.5 transition-colors duration-100 active:scale-95 ${
          visited ? "bg-gold-dark text-white active:opacity-80" : "text-gold-dark hover:bg-white/40 active:bg-white/60"
        }`}
      >
        <FlagIcon className="h-5 w-5" />
        <span className={`text-xs font-bold ${visited ? "text-white" : "text-brown-soft"}`}>
          已到訪
        </span>
      </button>

      <button
        type="button"
        onClick={handleRandomExplore}
        aria-label="隨機探索"
        className="flex w-1/5 flex-col items-center justify-center gap-1.5 py-3.5 text-gold-dark transition-colors duration-100 hover:bg-white/40 active:scale-95 active:bg-white/60"
      >
        <span aria-hidden className="text-lg leading-none">
          🎲
        </span>
        <span className="text-xs font-bold text-brown-soft">隨機探索</span>
      </button>

      <Link
        href="/"
        aria-label="回首頁"
        className="flex w-1/5 flex-col items-center justify-center gap-1.5 py-3.5 text-gold-dark transition-colors duration-100 hover:bg-white/40 active:scale-95 active:bg-white/60"
      >
        <HomeIcon className="h-5 w-5" />
        <span className="text-xs font-bold text-brown-soft">首頁</span>
      </Link>

      <button
        type="button"
        onClick={handleGoToMonasteries}
        aria-label="修道院總覽"
        className="flex w-1/5 flex-col items-center justify-center gap-1.5 py-3.5 text-gold-dark transition-colors duration-100 hover:bg-white/40 active:scale-95 active:bg-white/60"
      >
        <MonasteryIcon className="h-5 w-5" />
        <span className="text-xs font-bold text-brown-soft">修道院</span>
      </button>

      <button
        type="button"
        disabled
        aria-label="跟團旅遊，即將推出"
        className="flex w-1/5 cursor-not-allowed flex-col items-center justify-center gap-1.5 py-3.5 text-gold-dark opacity-40"
      >
        <TourIcon className="h-5 w-5" />
        <span className="text-xs font-bold text-brown-soft">跟團</span>
      </button>
    </div>
  );
}
