import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "美學遠征隊",
    short_name: "美學遠征隊",
    description: "AoE II World Wonders — 世紀帝國 II 文明與世界奇觀導覽",
    start_url: "/",
    display: "standalone",
    background_color: "#f4ecdc",
    theme_color: "#8b6635",
    lang: "zh-Hant",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
