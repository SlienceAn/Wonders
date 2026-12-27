import { Suspense } from "react";
import { civs, resolveCivCastle, resolveCivIcon } from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { applyWonderOverride } from "@/lib/wonderOverrides";
import HomeContent from "@/components/HomeContent";

export default async function Home() {
  const civsWithAssets = await Promise.all(
    civs.map(async (civ) => {
      const [iconSrc, castleSrc] = await Promise.all([
        resolveCivIcon(civ.nameEn),
        resolveCivCastle(civ.nameEn),
      ]);
      // 卡片上的「奇觀：◯◯◯」是差異化資訊，首頁只送卡片需要的欄位，不送整包 civs 資料
      const wonder = applyWonderOverride(civ.nameEn, getWonderByCivNameZh(civ.nameZh));
      return {
        nameZh: civ.nameZh,
        nameEn: civ.nameEn,
        civType: civ.civType,
        region: civ.region,
        icon: civ.icon,
        iconSrc,
        castleSrc,
        wonderName: wonder?.worldWonder ?? null,
        isChronicles: civ.isChronicles ?? false,
      };
    }),
  );

  // HomeContent 用 useSearchParams 讀篩選狀態（原則二：狀態進 URL），靜態輸出時
  // Next.js 要求讀取搜尋參數的元件包在 Suspense 裡，否則整頁會被迫改成純 client 渲染
  return (
    <Suspense fallback={null}>
      <HomeContent civs={civsWithAssets} />
    </Suspense>
  );
}
