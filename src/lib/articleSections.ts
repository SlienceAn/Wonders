export type ArticleSection = {
  heading: string;
  body: string;
};

// 依文章自己的「## 一、xxx」等二級標題切段，intro 是第一個標題之前的內容（含文章 H1 標題）
export function splitArticleSections(markdown: string): {
  intro: string;
  sections: ArticleSection[];
} {
  const parts = markdown.split(/^## (.+)$/m);
  const intro = parts[0]?.trim() ?? "";

  const sections: ArticleSection[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    sections.push({
      heading: parts[i].trim(),
      body: (parts[i + 1] ?? "").trim(),
    });
  }

  return { intro, sections };
}
