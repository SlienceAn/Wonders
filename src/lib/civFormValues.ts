// 後台表單用的欄位形狀——把 Civ／WorldWonder 裡「可能是 undefined」的選填欄位，
// 攤平成表單一定綁得到的具體值（空字串／空陣列），不然受控 input 會在 undefined
// 和字串之間切換，React 會丟 controlled/uncontrolled 的警告。沒有 fs 依賴，
// 伺服器頁面跟後台的 client component 都能安全 import。
import type { Civ, UniqueEntry } from "@/lib/civs";
import type { PreservationStatus, WorldWonder } from "@/lib/wonders";

export type HistoricalEntry = { nameZh: string; nameEn: string; period: string };

export type CivFormValues = {
  icon: string;
  civType: string;
  region: string;
  architecture: string;
  expansion: string;
  desc: string;
  iconTrivia: string;
  watermarkTrivia: string;
  uniqueUnit: string;
  uniqueTechs: string;
  uniqueUnitDetails: UniqueEntry[];
  uniqueTechDetails: UniqueEntry[];
  civBonuses: string[];
  teamBonus: string;
  historicalBasis: HistoricalEntry[];
  historicalBasisNote: string;
  castlePrototypeNames: string[];
  castleSource: string;
};

export function normalizeCivFormValues(civ: Civ): CivFormValues {
  return {
    icon: civ.icon ?? "",
    civType: civ.civType ?? "",
    region: civ.region ?? "",
    architecture: civ.architecture ?? "",
    expansion: civ.expansion ?? "",
    desc: civ.desc ?? "",
    iconTrivia: civ.iconTrivia ?? "",
    watermarkTrivia: civ.watermarkTrivia ?? "",
    uniqueUnit: civ.uniqueUnit ?? "",
    uniqueTechs: civ.uniqueTechs ?? "",
    uniqueUnitDetails: civ.uniqueUnitDetails ?? [],
    uniqueTechDetails: civ.uniqueTechDetails ?? [],
    civBonuses: civ.civBonuses ?? [],
    teamBonus: civ.teamBonus ?? "",
    historicalBasis: (civ.historicalBasis ?? []).map((h) => ({
      nameZh: h.nameZh,
      nameEn: h.nameEn,
      period: h.period,
    })),
    historicalBasisNote: civ.historicalBasisNote ?? "",
    castlePrototypeNames: civ.castlePrototypeNames ?? [],
    castleSource: civ.castleSource ?? "",
  };
}

export type WonderFormValues = {
  worldWonder: string;
  constructionPeriod: string;
  modernCountry: string;
  modernCity: string;
  preservationStatus: PreservationStatus | "";
};

export function normalizeWonderFormValues(wonder: WorldWonder | undefined): WonderFormValues {
  return {
    worldWonder: wonder?.worldWonder ?? "",
    constructionPeriod: wonder?.constructionPeriod ?? "",
    modernCountry: wonder?.modernCountry ?? "",
    modernCity: wonder?.modernCity ?? "",
    preservationStatus: wonder?.preservationStatus ?? "",
  };
}
