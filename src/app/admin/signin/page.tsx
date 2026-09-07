import { signIn } from "@/auth";

export const metadata = {
  robots: { index: false, follow: false },
};

// AccessDenied：signIn callback 判定 email 不在白名單（見 src/auth.ts）。其他值一律當
// 「一般性登入失敗」處理，不用把 Auth.js 內部的錯誤代碼直接攤給使用者看。
function errorMessage(error: string | undefined): string | null {
  if (!error) return null;
  if (error === "AccessDenied") return "這個 Google 帳號不在後臺白名單裡，無法登入。";
  return "登入失敗，請再試一次。";
}

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message = errorMessage(error);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#efece4] p-6">
      <div className="w-full max-w-sm rounded-xl border border-[#dcd6c8] bg-white p-6 text-center shadow-sm">
        <b className="block text-lg font-black text-[#332c1f]">世界奇觀 後台</b>
        <p className="mb-5 mt-1 text-xs font-bold text-[#75705f]">請用授權的 Google 帳號登入</p>

        {message && (
          <p className="mb-4 rounded-lg bg-[#fbe9e6] px-3 py-2 text-xs font-bold text-[#a13c2f]">
            {message}
          </p>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/admin" });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-lg bg-[#26201a] px-4 py-2.5 text-sm font-bold text-[#e8e1d2] hover:bg-[#332b21]"
          >
            使用 Google 登入
          </button>
        </form>
      </div>
    </div>
  );
}
