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

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-parchment px-6 text-center">
      <div className="mb-5 flex h-[88px] w-[88px] items-center justify-center rounded-full border border-border-gold bg-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-10 w-10 text-gold-dark"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
          <path d="M8.5 11h5M11 8.5v5" strokeDasharray="1.5 2.2" />
        </svg>
      </div>

      <p className="font-serif-tc text-6xl font-black text-gold-dark/85">404</p>
      <h1 className="mt-2 font-serif-tc text-xl font-bold text-brown">
        這個地方不在地圖上
      </h1>
      <p className="mb-6 max-w-xs text-sm leading-relaxed text-brown-soft">
        你要找的文明或奇觀頁面不存在，可能是網址打錯，或這個頁面已經搬家了。
      </p>

      <Link
        href="/"
        className="flex items-center gap-1.5 rounded-full bg-gold-dark px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brown"
      >
        <HomeIcon className="h-4 w-4 shrink-0" />
        回首頁
      </Link>
    </div>
  );
}
