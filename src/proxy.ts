import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Next.js 16 把 middleware.ts 改名成 proxy.ts（功能不變）。這裡只負責「沒登入就導去
// 登入頁／回 401」的體驗層攔截；proxy 不是唯一防線，真正的驗證還是在各個
// Server Component／API route 裡各自呼叫 auth() 再檢查一次（見 admin/layout.tsx、
// api/upload、api/civ-fields、api/wonder-fields），避免 proxy 被繞過就整個裸奔。
export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/signin") return;

  if (!req.auth) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "未登入" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/signin", req.nextUrl));
  }
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/upload",
    "/api/civ-fields",
    "/api/wonder-fields",
    "/api/admin-migrate-images",
  ],
};
