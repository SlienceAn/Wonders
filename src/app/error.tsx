"use client";

import { useEffect } from "react";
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

function RetryIcon({ className }: { className?: string }) {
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
      <path d="M21 12a9 9 0 1 1-3-6.7" />
      <path d="M21 4v5h-5" />
    </svg>
  );
}

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-parchment px-6 text-center">
      <div className="mb-5 flex h-[88px] w-[88px] items-center justify-center rounded-full border border-red-100 bg-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-10 w-10 text-red-700"
          aria-hidden
        >
          <path d="M12 3l9 16H3L12 3Z" />
          <path d="M12 9.5v4.5" />
          <circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      </div>

      <h1 className="font-serif-tc text-xl font-bold text-brown">
        暫時出了一點問題
      </h1>
      <p className="mb-6 max-w-xs text-sm leading-relaxed text-brown-soft">
        頁面載入時發生非預期的錯誤，可能是暫時的網路狀況，試著重新整理看看。
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => retry()}
          className="flex items-center gap-1.5 rounded-full bg-gold-dark px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brown"
        >
          <RetryIcon className="h-3.5 w-3.5 shrink-0" />
          重試
        </button>
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-border-gold bg-white px-5 py-2.5 text-sm font-bold text-brown-soft transition-colors hover:bg-parchment-panel"
        >
          <HomeIcon className="h-4 w-4 shrink-0" />
          回首頁
        </Link>
      </div>

      {process.env.NODE_ENV === "development" && error.digest && (
        <p className="mt-6 rounded border border-border-gold bg-parchment-panel px-2.5 py-1 font-mono text-[10.5px] text-brown-soft/70">
          錯誤代碼：{error.digest}
        </p>
      )}
    </div>
  );
}
