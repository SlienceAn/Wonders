import type { Components } from "react-markdown";

const CHINESE_DIGITS = [
  "",
  "一",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
];

// 小標題「1. 」「2. 」開頭的阿拉伯數字改成中文數字「一、」「二、」，
// 避免宋體漢字旁邊夾雜著風格不搭的西式襯線數字；文章資料本身不用逐篇修改。
function toChineseOrdinal(n: number): string {
  if (n >= 1 && n <= 10) return CHINESE_DIGITS[n];
  return String(n);
}

function localizeHeadingNumber(text: string): string {
  return text.replace(/^(\d+)\.\s*/, (_match, digits: string) => {
    const n = Number(digits);
    return `${toChineseOrdinal(n)}、`;
  });
}

export const articleMarkdownComponents: Components = {
  h3: ({ children, ...props }) => {
    const localized =
      typeof children === "string" ? localizeHeadingNumber(children) : children;
    return <h3 {...props}>{localized}</h3>;
  },
};
