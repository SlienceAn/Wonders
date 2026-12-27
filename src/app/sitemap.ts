import type { MetadataRoute } from "next";
import { civs, slugify } from "@/lib/civs";
import { getMonasteryGroups } from "@/lib/monasteries";

// 正式網域還沒接好前，先用環境變數覆寫；沒設就退回 Vercel 預設的 *.vercel.app，
// 讓本地建置與未設定網域的預覽環境至少能跑出合法（雖然不是最終網址）的 sitemap。
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wonders-app.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const monasteryGroups = await getMonasteryGroups();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${SITE_URL}/monasteries`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  // 三視角（遊戲資訊／奇觀歷史／城堡考究）現在是三個獨立子路由，各自可被索引、可分享，
  // 全部收進 sitemap；遊戲資訊是最常被查的預設視角，priority 略高於另外兩個子視角
  const civRoutes: MetadataRoute.Sitemap = civs.flatMap((civ) => {
    const slug = slugify(civ.nameEn);
    return [
      {
        url: `${SITE_URL}/civs/${slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/civs/${slug}/history`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      },
      {
        url: `${SITE_URL}/civs/${slug}/castle`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      },
    ];
  });

  const monasteryRoutes: MetadataRoute.Sitemap = monasteryGroups.map((group) => ({
    url: `${SITE_URL}/monasteries/${group.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...civRoutes, ...monasteryRoutes];
}
