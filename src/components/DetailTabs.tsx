"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 三視角常駐分頁列：遊戲資訊／奇觀歷史／城堡考究，點擊即導航（原則二），不是 client
// state 切換。放在 layout.tsx 裡、三個子路由共用，不用再各自在側欄畫一份局部切換鈕。
export default function DetailTabs({
  slug,
  hasWonderHistory,
  castleWord,
}: {
  slug: string;
  hasWonderHistory: boolean;
  castleWord: string;
}) {
  const pathname = usePathname();
  const base = `/civs/${slug}`;
  const tabs = [
    { label: "遊戲資訊", href: base },
    ...(hasWonderHistory ? [{ label: "奇觀歷史", href: `${base}/history` }] : []),
    { label: `${castleWord}考究`, href: `${base}/castle` },
  ];

  return (
    <div
      role="tablist"
      aria-label="文明詳細頁視角"
      className="flex gap-1 rounded-xl border border-border-gold bg-white p-1 shadow-sm"
    >
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={`flex-1 rounded-lg px-5 py-2 text-center font-sans-tc text-sm font-bold transition-colors duration-100 active:scale-95 ${
              active
                ? "bg-gold-dark text-white"
                : "text-brown-soft hover:bg-parchment-panel hover:text-brown"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
