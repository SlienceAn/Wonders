import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack 找專案根目錄的預設方式，是往上層資料夾找 lockfile（pnpm-lock.yaml／
  // package-lock.json…），找到就當成根目錄。有人的機器上這個專案外層剛好還有一層
  // 資料夾放著別的專案、也有自己的 lockfile，就會被誤判成根目錄，多掃整層外部檔案
  // 系統並跳警告。固定成 process.cwd()，前提是照慣例從專案根目錄（package.json 所在
  // 位置）執行 next dev／next build——Vercel 的建置流程本來就是這樣跑的。
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
