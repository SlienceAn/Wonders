"use client";

import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ArticleSection } from "@/lib/articleSections";
import { articleMarkdownComponents } from "@/components/articleMarkdownComponents";

// 手機／平板版的文章區塊，依文章自己的章節標題摺疊，仿維基百科手機版
// 選擇性接受一個「遊戲資訊」列，跟章節放在同一張卡片、同一個 divide-y 清單裡，避免視覺上分裂成兩塊
export default function ArticleAccordion({
  intro,
  sections,
  infoTitle,
  infoContent,
}: {
  intro: string;
  sections: ArticleSection[];
  infoTitle?: string;
  infoContent?: ReactNode;
}) {
  const [openKey, setOpenKey] = useState<number | "info" | null>(null);

  // intro 通常只有文章自己的 H1 標題（已用 CSS 隱藏，跟頁面上方的文明名稱重複），
  // 偶爾標題後面還接一條 "---" 分隔線（同樣隱藏），拿掉這兩者後如果沒有其他內容，
  // 就不要留一整塊空白的框
  const visibleIntro = intro
    .replace(/^#[^\n]*\n?/, "")
    .replace(/^\s*-{3,}\s*$/gm, "")
    .trim();

  function toggle(key: number | "info") {
    setOpenKey((prev) => (prev === key ? null : key));
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border-gold bg-white">
      {visibleIntro && (
        <div className="prose-wonder max-w-none border-b border-border-gold px-4 py-4 font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={articleMarkdownComponents}>
            {intro}
          </ReactMarkdown>
        </div>
      )}

      <div className="divide-y divide-border-gold">
        {infoContent && (
          <div>
            <button
              type="button"
              onClick={() => toggle("info")}
              aria-expanded={openKey === "info"}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span className="font-sans-tc text-base font-bold text-brown">
                {infoTitle}
              </span>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-4 w-4 shrink-0 text-gold-dark transition-transform duration-200 ${
                  openKey === "info" ? "rotate-180" : ""
                }`}
                aria-hidden
              >
                <path d="M5 7.5 10 12.5 15 7.5" />
              </svg>
            </button>
            {openKey === "info" && (
              <div className="px-4 pb-4 text-[15px]">{infoContent}</div>
            )}
          </div>
        )}

        {sections.map((section, index) => {
          const isOpen = openKey === index;
          return (
            <div key={section.heading}>
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="font-sans-tc text-base font-bold text-brown">
                  {section.heading}
                </span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`h-4 w-4 shrink-0 text-gold-dark transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden
                >
                  <path d="M5 7.5 10 12.5 15 7.5" />
                </svg>
              </button>
              {isOpen && (
                <div className="prose-wonder max-w-none px-4 pb-4 font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={articleMarkdownComponents}>
                    {section.body}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
