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
  // 圖片改存 Vercel Blob 後，civs.ts 的 resolver 回傳的是 Blob 給的完整網址（外部網域），
  // next/image 預設只放行同網域的圖，外部網域一定要白名單起來，不然會直接 400。
  // Blob 網址固定是 <store-id>.public.blob.vercel-storage.com，*.只吃一段子網域，
  // 跟 store-id 的形狀對得上。
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        search: "",
      },
    ],
  },
};

export default nextConfig;
