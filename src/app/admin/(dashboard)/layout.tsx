import { redirect } from "next/navigation";
import { auth } from "@/auth";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = {
  robots: { index: false, follow: false },
};

// 後台整體外殼：側邊導覽固定在左邊，右邊是各頁自己的內容。配色（深色側欄＋中性灰底）
// 刻意跟公開頁的羊皮紙質感拉開——這裡是資訊密度高的工具介面，不是給訪客看的頁面，
// 金色只留給強調色（選中狀態、主要按鈕），不是整頁的主色。
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // src/proxy.ts 已經攔過一次沒登入的請求，這裡是第二層真檢查——proxy 不是唯一防線
  // （Next.js 官方文件本身也提醒 proxy 可能被繞過），Server Component 自己一定要再驗一次。
  const session = await auth();
  if (!session) {
    redirect("/admin/signin");
  }

  return (
    <div className="flex min-h-screen items-start bg-[#efece4] text-[#332c1f]">
      <AdminNav userEmail={session.user?.email ?? null} />
      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}
