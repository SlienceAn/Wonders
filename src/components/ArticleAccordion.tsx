"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ArticleSection } from "@/lib/articleSections";

// 手機／平板版的文章區塊，依文章自己的章節標題摺疊，仿維基百科手機版
export default function ArticleAccordion({
  intro,
  sections,
}: {
  intro: string;
  sections: ArticleSection[];
}) {
  const [openSet, setOpenSet] = useState<Set<number>>(new Set());

  function toggle(index: number) {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  return (
    <div className="prose-wonder max-w-none font-sans-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
      {intro && <ReactMarkdown remarkPlugins={[remarkGfm]}>{intro}</ReactMarkdown>}

      <div className="mt-2 divide-y divide-border-gold border-t border-border-gold">
        {sections.map((section, index) => {
          const isOpen = openSet.has(index);
          return (
            <div key={section.heading}>
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 py-3 text-left"
              >
                <span className="font-serif-tc text-base font-bold text-brown">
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
                <div className="pb-4">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{section.body}</ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
