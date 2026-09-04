import type { Components } from "react-markdown";

// 小標題「1. 」「2. 」開頭的阿拉伯數字編號直接拿掉：h3 現在左側有金褐色短豎條
// （見 globals.css .prose-wonder h3::before）當作視覺標記，不需要再靠數字編號辨識層級，
// 文章資料本身不用逐篇修改。
function stripHeadingNumber(text: string): string {
  return text.replace(/^\d+\.\s*/, "");
}

export const articleMarkdownComponents: Components = {
  h3: ({ children, ...props }) => {
    const stripped =
      typeof children === "string" ? stripHeadingNumber(children) : children;
    return <h3 {...props}>{stripped}</h3>;
  },
};
