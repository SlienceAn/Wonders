import { civs, resolveCivIcon, resolveCivWatermark } from "@/lib/civs";
import HomeContent from "@/components/HomeContent";

export default async function Home() {
  const civsWithAssets = await Promise.all(
    civs.map(async (civ) => {
      const [iconSrc, watermarkSrc] = await Promise.all([
        resolveCivIcon(civ.nameEn),
        resolveCivWatermark(civ.nameEn),
      ]);
      return {
        nameZh: civ.nameZh,
        nameEn: civ.nameEn,
        civType: civ.civType,
        region: civ.region,
        icon: civ.icon,
        iconSrc,
        watermarkSrc,
        isChronicles: civ.isChronicles ?? false,
      };
    }),
  );

  return <HomeContent civs={civsWithAssets} />;
}
