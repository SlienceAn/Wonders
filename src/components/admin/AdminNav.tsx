"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

function PersonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <circle cx="10" cy="7" r="3.2" />
      <path d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <rect x="4.5" y="9" width="11" height="8" rx="1.5" />
      <path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" />
    </svg>
  );
}

function WonderIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <path d="M4 17h12M5 17V9l5-5 5 5v8M8 17v-5h4v5" />
    </svg>
  );
}

// 後台自己的側邊導覽，配色跟公開頁刻意拉開（見 admin/layout.tsx 開頭的說明）。
// 「城堡考究文章」「奇觀歷史文章」是長文，不開放在後台編輯（見 CastleResearch／
// content/wonders/*.md），列在這裡是為了誠實告知「這裡管得到什麼、管不到什麼」，
// 不是隱藏不提——不然使用者只會覺得後台缺東西，不知道是刻意不做。
export default function AdminNav({ userEmail }: { userEmail: string | null }) {
  const pathname = usePathname();
  const civsActive = pathname === "/admin" || pathname?.startsWith("/admin/civs");

  return (
    <nav className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-y-auto bg-[#26201a] p-3 text-[#e8e1d2]">
      <div className="mb-3.5 flex items-center gap-2.5 border-b border-white/10 px-2 pb-4">
        <WonderIcon className="h-5 w-5 shrink-0 text-[#d9bd86]" />
        <div>
          <b className="block text-sm font-black leading-tight">世界奇觀 後台</b>
          <span className="text-[10.5px] font-bold tracking-wide text-[#a89a7d]">ADMIN</span>
        </div>
      </div>

      <p className="mb-1.5 px-2.5 text-[10.5px] font-bold tracking-wider text-[#8c8168]">內容</p>
      <Link
        href="/admin"
        className={`mb-0.5 flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-bold ${
          civsActive ? "bg-[#3a3226] text-white" : "text-[#cdc3a9] hover:bg-white/5"
        }`}
      >
        <PersonIcon className={`h-4 w-4 shrink-0 ${civsActive ? "text-[#d9bd86]" : ""}`} />
        文明資料
      </Link>

      <p className="mb-1.5 mt-5 px-2.5 text-[10.5px] font-bold tracking-wider text-[#8c8168]">唯讀（不可編輯）</p>
      <span className="mb-0.5 flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-bold text-[#726a56]">
        <LockIcon className="h-4 w-4 shrink-0 opacity-70" />
        城堡考究文章
      </span>
      <span className="flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-bold text-[#726a56]">
        <LockIcon className="h-4 w-4 shrink-0 opacity-70" />
        奇觀歷史文章
      </span>

      <div className="mt-auto rounded-lg border border-white/10 bg-white/5 p-2.5">
        <span className="block truncate text-[11px] font-bold text-[#cdc3a9]" title={userEmail ?? undefined}>
          {userEmail ?? "已登入"}
        </span>
        <button
          type="button"
          onClick={() => signOut({ redirectTo: "/admin/signin" })}
          className="mt-1.5 text-[11px] font-bold text-[#d9bd86] hover:underline"
        >
          登出
        </button>
      </div>
    </nav>
  );
}
