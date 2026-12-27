"use client";

import { useEffect, useState } from "react";
import { slugifyHeading } from "@/components/articleMarkdownComponents";

// 奇觀歷史正文（lg+）右側 sticky 章節導覽：取代原本桌機的手風琴摺疊——17 萬字文章的
// 價值在閱讀，全收合等於把書釘起來（P4）。新設計正文預設全展開，這顆導覽只負責「告訴
// 讀者目前讀到哪裡、點了跳去哪裡」，用 IntersectionObserver 追蹤目前捲動到哪個標題
// 區段，在清單裡即時高亮，不用使用者自己數捲軸位置。
export default function ChapterNav({
  headings,
  idPrefix = "",
}: {
  headings: string[];
  /** 跟同一份正文渲染時用的 idPrefix 對齊，見 articleMarkdownComponents.tsx 的說明 */
  idPrefix?: string;
}) {
  const [activeHeading, setActiveHeading] = useState<string | null>(
    headings[0] ?? null,
  );

  useEffect(() => {
    const entries = headings
      .map((heading) => ({
        heading,
        el: document.getElementById(slugifyHeading(heading, idPrefix)),
      }))
      .filter((e): e is { heading: string; el: HTMLElement } => e.el !== null);

    if (entries.length === 0) return;

    // rootMargin 把有效判定區收窄成貼齊視窗頂端的一條窄帶（頂欄高度往下留一點），
    // 標題越過這條線才算「目前在讀這段」，是常見的 scrollspy 作法
    const observer = new IntersectionObserver(
      (observed) => {
        for (const entry of observed) {
          if (entry.isIntersecting) {
            const match = entries.find((e) => e.el === entry.target);
            if (match) setActiveHeading(match.heading);
          }
        }
      },
      { rootMargin: "-96px 0px -75% 0px", threshold: 0 },
    );
    entries.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings, idPrefix]);

  if (headings.length === 0) return null;

  return (
    <nav
      aria-label="章節導覽"
      className="rounded-xl border border-border-gold bg-white p-4 shadow-sm"
    >
      <p className="mb-2.5 px-2 font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
        章節導覽
      </p>
      <ul className="flex flex-col gap-0.5">
        {headings.map((heading) => {
          const active = activeHeading === heading;
          return (
            <li key={heading}>
              <a
                href={`#${slugifyHeading(heading, idPrefix)}`}
                aria-current={active ? "location" : undefined}
                className={`block truncate rounded-lg px-2.5 py-2 font-serif-tc text-[13.5px] font-bold transition-colors duration-100 ${
                  active
                    ? "bg-gold-dark text-white"
                    : "text-brown-soft hover:bg-parchment-panel hover:text-brown"
                }`}
              >
                {heading}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
