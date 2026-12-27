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

  const civRoutes: MetadataRoute.Sitemap = civs.map((civ) => ({
    url: `${SITE_URL}/civs/${slugify(civ.nameEn)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const monasteryRoutes: MetadataRoute.Sitemap = monasteryGroups.map((group) => ({
    url: `${SITE_URL}/monasteries/${group.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...civRoutes, ...monasteryRoutes];
}
