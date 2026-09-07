import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// 後臺登入只開放白名單裡的 email，不是任何 Google 帳號都能進——在 signIn callback
// 擋，沒過白名單的帳號連 session 都不會建立，不是「能登入但看不到內容」。
const allowedEmails = (process.env.ADMIN_ALLOWED_EMAILS ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  trustHost: true,
  callbacks: {
    async signIn({ user }) {
      return !!user.email && allowedEmails.includes(user.email.toLowerCase());
    },
  },
});
