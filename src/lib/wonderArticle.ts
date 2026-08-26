import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { slugify } from "@/lib/civs";

const WONDER_ARTICLE_DIR = path.join(process.cwd(), "content", "wonders");

// 奇觀歷史與建築特色文章，每個文明一個 .md 檔，檔名用跟圖片一樣的 slug
export function getWonderArticle(nameEn: string): string | null {
  const slug = slugify(nameEn);
  const filePath = path.join(WONDER_ARTICLE_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return matter(raw).content.trim();
}
