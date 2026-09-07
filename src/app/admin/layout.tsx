import { notFound } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = {
  robots: { index: false, follow: false },
};

// 後台整體外殼：側邊導覽固定在左邊，右邊是各頁自己的內容。配色（深色側欄＋中性灰底）
// 刻意跟公開頁的羊皮紙質感拉開——這裡是資訊密度高的工具介面，不是給訪客看的頁面，
// 金色只留給強調色（選中狀態、主要按鈕），不是整頁的主色。
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // 僅限本機開發模式使用，正式建置／部署一律 404
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="flex min-h-screen bg-[#efece4] text-[#332c1f]">
      <AdminNav />
      <main className="min-w-0 flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
