import { redirect } from "next/navigation";
import { getMonasteryGroups } from "@/lib/monasteries";

// 每次進站重骰，所以不能預先靜態產生——靜態化的話所有人都會被送到建置當下抽中的那一篇。
export const dynamic = "force-dynamic";

// 隨機只決定「你被送到哪一篇」，網址本身仍然是那一篇的固定網址：
// 這樣分享得出去、重新整理不會換內容，也才進得了搜尋。
export default async function RandomMonasteryPage() {
  const groups = await getMonasteryGroups();
  if (groups.length === 0) redirect("/monasteries");
  const pick = groups[Math.floor(Math.random() * groups.length)];
  redirect(`/monasteries/${pick.slug}`);
}
