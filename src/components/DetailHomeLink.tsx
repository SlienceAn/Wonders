import Link from "next/link";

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

// 詳細頁標題列最左側的「回首頁」。原本跟分頁切換、已到訪擠在同一個膠囊的最右端，但它是
// 離開這一頁的唯一出口，跟「切換要看哪一段內容」「標記到訪」是完全不同性質的操作——移到
// 最左側、用一道分隔線跟文明名稱隔開，回到返回動線的慣例位置，也是 F 型閱讀的第一站。
// 白底描邊，跟右側分頁的實心金底、已到訪的淺金底在填充層級上拉開：它是導航，沒有選中狀態。
export default function DetailHomeLink() {
  return (
    <Link
      href="/"
      title="回首頁"
      className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border-gold bg-white px-3.5 font-serif-tc text-sm font-bold text-brown transition-colors hover:border-gold-dark hover:text-gold-dark"
    >
      <HomeIcon className="h-[15px] w-[15px]" />
      回首頁
    </Link>
  );
}
