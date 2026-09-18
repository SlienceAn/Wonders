import type { Components } from "react-markdown";

// 小標題「1. 」「2. 」開頭的阿拉伯數字編號直接拿掉：h3 現在左側有金褐色短豎條
// （見 globals.css .prose-wonder h3::before）當作視覺標記，不需要再靠數字編號辨識層級，
// 文章資料本身不用逐篇修改。
function stripHeadingNumber(text: string): string {
  return text.replace(/^\d+\.\s*/, "");
}

// 章節導覽（page.tsx 的 WonderSectionNav）跟正文的 h2 錨點要用同一套規則算 id，
// 兩邊各自 import 這個函式、餵同一份標題文字（articleSections 切出來的 heading），
// 不會有算法兜不起來的問題。中文標題本身當 id（瀏覽器會自動處理成合法網址片段），
// 不特別轉羅馬拼音——反正只在同一頁面內部跳轉，不是給外部連結referencing用的網址。
//
// idPrefix：同一篇文章的正文在 lg（平板）跟 2xl（桌機）兩個版型各自整份重新渲染一次
// （用 CSS hidden/2xl:flex 切換顯示，兩份同時在 DOM 裡），標題文字相同就會算出同一個
// id，瀏覽器的 getElementById／錨點跳轉永遠抓到「DOM 裡第一個」那份——也就是可能剛好
// 是目前被隱藏的那份，點了導覽列卻跳不動。平板、桌機兩份正文各自帶一個不同的 idPrefix，
// id 才不會互相打架。
export function slugifyHeading(text: string, idPrefix = ""): string {
  return `${idPrefix}sec-${encodeURIComponent(text.trim())}`;
}

export function createArticleMarkdownComponents(idPrefix = ""): Components {
  return {
    h2: ({ children, ...props }) => {
      const id =
        typeof children === "string"
          ? slugifyHeading(children, idPrefix)
          : undefined;
      return (
        <h2 id={id} {...props}>
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }) => {
      const stripped =
        typeof children === "string" ? stripHeadingNumber(children) : children;
      return <h3 {...props}>{stripped}</h3>;
    },
  };
}

// ArticleAccordion（手機版）用得到 h3 編號去除，但它從不渲染 markdown 的 h2 節點
// （章節標題文字是切好後直接當 <summary> 純文字顯示，不經過 ReactMarkdown），
// 不需要指定 idPrefix，維持原本的無參數呼叫即可
export const articleMarkdownComponents: Components =
  createArticleMarkdownComponents();
