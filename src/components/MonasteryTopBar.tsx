import Link from "next/link";
import Image from "next/image";

function DiceIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="3" width="14" height="14" rx="3.5" />
      <circle cx="7.2" cy="7.2" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12.8" cy="12.8" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12.8" cy="7.2" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ListIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M4 6h12M4 10h12M4 14h8" />
    </svg>
  );
}

// 修道院文章頁／索引頁共用的標題列。沒有沿用首頁那條橫幅：那一條掛著搜尋、篩選、
// 到訪進度等全部針對文明清單的工具，搬到只讀一篇建築的頁面上每一顆都是空的。
// 這裡只留三件事——回首頁、回索引、換一篇——其餘留給內容。
// sticky 貼頂：文章會滑很長，換一篇跟回索引不該要求先滑回最上面。
export default function MonasteryTopBar({
  counter,
  showIndexLink = true,
}: {
  /** 文章頁顯示「建築風格 01 / 17」，索引頁不需要 */
  counter?: string;
  showIndexLink?: boolean;
}) {
  return (
    <div className="sticky top-0 z-30 border-b border-border-gold bg-white">
      <div className="mx-auto flex max-w-[1180px] items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-full pr-1 text-brown transition-colors hover:text-gold-dark"
        >
          <Image
            src="/icons/icon_192.png"
            alt=""
            width={30}
            height={30}
            className="h-[30px] w-[30px] shrink-0 rounded-lg"
          />
          <span className="hidden font-serif-tc text-sm font-black sm:inline">世界奇觀</span>
        </Link>

        <div className="hidden h-6 w-px shrink-0 bg-border-gold sm:block" aria-hidden />

        {showIndexLink ? (
          <Link
            href="/monasteries"
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border-gold px-3 font-serif-tc text-[13px] font-bold text-brown transition-colors hover:border-gold-dark hover:text-gold-dark sm:px-4"
          >
            <ListIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">修道院索引</span>
          </Link>
        ) : (
          <span className="flex min-h-11 shrink-0 items-center font-serif-tc text-[13px] font-bold text-brown">
            修道院索引
          </span>
        )}

        {counter && (
          <span className="hidden shrink-0 font-mono text-xs font-bold tracking-wider text-brown-soft md:inline">
            {counter}
          </span>
        )}

        <Link
          href="/monasteries/random"
          prefetch={false}
          className="ml-auto flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-gold-dark px-3.5 font-serif-tc text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-brown active:scale-95 sm:px-4"
        >
          <DiceIcon className="h-[15px] w-[15px] shrink-0" />
          {counter ? "換一個" : "隨機一篇"}
        </Link>
      </div>
    </div>
  );
}
