import { civs, resolveCivIcon, resolveCivWatermark } from "@/lib/civs";
import { getMonasteryGroups } from "@/lib/monasteries";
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

  const monasteryGroups = getMonasteryGroups();

  return <HomeContent civs={civsWithAssets} monasteryGroups={monasteryGroups} />;
}
