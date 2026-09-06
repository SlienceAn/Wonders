import { civs, resolveCivIcon, resolveCivWatermark } from "@/lib/civs";
import HomeContent from "@/components/HomeContent";

export default function Home() {
  const civsWithAssets = civs.map((civ) => ({
    nameZh: civ.nameZh,
    nameEn: civ.nameEn,
    civType: civ.civType,
    region: civ.region,
    icon: civ.icon,
    iconSrc: resolveCivIcon(civ.nameEn),
    watermarkSrc: resolveCivWatermark(civ.nameEn),
  }));

  return <HomeContent civs={civsWithAssets} />;
}
