import { signIn } from "@/auth";

export const metadata = {
  robots: { index: false, follow: false },
};

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 6.5v4M10 13.2v.1" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden>
      <rect x="4.5" y="9" width="11" height="8" rx="1.5" />
      <path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" />
    </svg>
  );
}

// AccessDenied：signIn callback 判定 email 不在白名單（見 src/auth.ts）。其他值一律當
// 「一般性登入失敗」處理，不用把 Auth.js 內部的錯誤代碼直接攤給使用者看。
function errorMessage(error: string | undefined): string | null {
  if (!error) return null;
  if (error === "AccessDenied") return "這個 Google 帳號不在後台白名單裡，無法登入。如果這是誤判，請聯絡管理員加入名單。";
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
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[56fr_44fr]">
      {/* 品牌面板：背景是 world.jpg 處理過的金色低透明度版本（見 public/images/signin-map.png，
          産生方式見開發紀錄），疊一層由淺到深的漸層讓文字在任何一段都維持可讀性。 */}
      <div
        className="relative flex flex-col overflow-hidden bg-[#26201a] bg-cover px-8 py-12 text-[#e8e1d2] md:px-14 md:py-16"
        style={{ backgroundImage: "url(/images/signin-map.png)", backgroundPosition: "center 38%" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(38,32,26,.55) 0%, rgba(38,32,26,.86) 62%, #26201a 100%)",
          }}
        />
        <div className="relative z-10">
          <p className="mb-5 text-[11px] font-extrabold tracking-[0.16em] text-[#d9bd86]">AESTHETICS · ADMIN</p>
          <h1 className="mb-4 font-serif-tc text-4xl font-black leading-tight">美學遠征隊</h1>
          <p className="max-w-[34ch] text-[13.5px] leading-relaxed text-[#a89a7d]">
            管理每個文明的資料、城堡與奇觀圖片——這裡是編輯內容的地方，不是給訪客看的頁面。
          </p>
        </div>
      </div>

      {/* 登入表單面板 */}
      <div className="flex items-center justify-center border-l border-[#d8d2c0] bg-[#efece4] px-8 py-14">
        <div className="w-full max-w-[300px]">
          {message && (
            <div className="mb-5 flex items-start gap-2.5 border-l-[3px] border-[#b3453d] bg-[#faeae7] px-3.5 py-2.5 text-left">
              <AlertIcon className="mt-0.5 h-[15px] w-[15px] shrink-0 text-[#b3453d]" />
              <span className="text-[12.5px] leading-relaxed text-[#7a2e24]">{message}</span>
            </div>
          )}

          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/admin" });
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2.5 rounded border border-[#d2cbb5] bg-white px-4 py-2.5 text-sm font-bold text-[#3c4043] hover:bg-[#fafafa]"
            >
              <GoogleLogo />
              使用 Google 帳戶登入
            </button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-[#75705f]">
            僅 <b className="font-bold text-[#332c1f]">白名單內的 Google 帳號</b>{" "}
            可以進入後台管理系統，如需開通請聯絡管理員。
          </p>

          <hr className="my-6 border-[#dcd6c8]" />

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#75705f]">
            <LockIcon className="h-3 w-3 shrink-0 text-[#e0b968]" />
            內容經過身分驗證保護
          </div>
        </div>
      </div>
    </div>
  );
}
