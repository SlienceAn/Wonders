import { notFound } from "next/navigation";
import {
  getCivBySlug,
  resolveCivCastle,
  resolveCivCastlePrototypes,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { applyWonderOverride } from "@/lib/wonderOverrides";
import { fetchWikiArticle } from "@/lib/wikipedia";
import CastleResearch from "@/components/CastleResearch";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);
  if (!civ) {
    return { title: "找不到文明" };
  }
  const buildingWord = civ.isChronicles ? "堡壘" : "城堡";
  const prototype = civ.castlePrototypeNames?.[0];
  return {
    title: `${civ.nameZh}${buildingWord}考究`,
    description: prototype
      ? `${civ.nameZh} ${civ.nameEn}遊戲內${buildingWord}模型的現實原型建築考據：${prototype}。`
      : `${civ.nameZh} ${civ.nameEn}遊戲內${buildingWord}模型的現實原型建築考據。`,
  };
}

export default async function CivCastlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);

  if (!civ) {
    notFound();
  }

  const castlePrototypeNames = civ.castlePrototypeNames ?? [];
  const realBuildingDescriptors = civ.castleRealBuildings ?? [];

  const [castleImage, castlePrototypePhotos, realBuildingArticles] =
    await Promise.all([
      resolveCivCastle(civ.nameEn),
      resolveCivCastlePrototypes(civ.nameEn, castlePrototypeNames.length),
      Promise.all(
        realBuildingDescriptors.map((b) =>
          fetchWikiArticle(b.wikiTitle, b.wikiLang),
        ),
      ),
    ]);

  // 逐筆抓，個別抓不到（維基條目改名、網路問題……）就跳過那一筆，不會因為其中一筆失敗
  // 就讓整組原型建築都不顯示
  const realBuildings = realBuildingDescriptors
    .map((descriptor, i) => {
      const article = realBuildingArticles[i];
      if (!article) return null;
      return {
        nameZh: descriptor.nameZh,
        nameEn: descriptor.nameEn,
        note: article.paragraphs,
        photoSrc: article.photoSrc ?? undefined,
      };
    })
    .filter((b) => b !== null);

  const castlePrototypes = castlePrototypeNames.map((name, i) => ({
    name,
    src: castlePrototypePhotos[i] ?? null,
  }));

  const wonder = applyWonderOverride(
    civ.nameEn,
    getWonderByCivNameZh(civ.nameZh),
  );

  const castleWord = civ.isChronicles ? "堡壘" : "城堡";
  const castleWordEn = civ.isChronicles ? "Fort" : "Castle";

  return (
    <CastleResearch
      civZh={civ.nameZh}
      civEn={civ.nameEn}
      modelSrc={castleImage}
      prototypes={castlePrototypes}
      reference={civ.castleReference ?? null}
      source={civ.castleSource ?? null}
      realBuildings={realBuildings}
      buildingWord={castleWord}
      buildingWordEn={castleWordEn}
      hasWonderHistory={!!wonder?.worldWonder}
      historyHref={`/civs/${slug}/history`}
    />
  );
}
