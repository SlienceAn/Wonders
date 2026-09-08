import {
  civs,
  resolveCivIcon,
  resolveCivCastlePrototypes,
} from "@/lib/civs";
import { overriddenKeysFor } from "@/lib/civOverrides";
import { overriddenWonderKeysFor } from "@/lib/wonderOverrides";
import CivListTable, { type CivListRow } from "@/components/admin/CivListTable";

export default async function AdminCivListPage() {
  const rows: CivListRow[] = await Promise.all(
    civs.map(async (civ) => {
      const names = civ.castlePrototypeNames ?? [];
      const [photos, iconSrc] = await Promise.all([
        resolveCivCastlePrototypes(civ.nameEn, names.length),
        resolveCivIcon(civ.nameEn),
      ]);
      const overriddenCount =
        overriddenKeysFor(civ.nameEn).length + overriddenWonderKeysFor(civ.nameEn).length;

      return {
        nameZh: civ.nameZh,
        nameEn: civ.nameEn,
        civType: civ.civType,
        iconSrc,
        overriddenCount,
        missingCastlePhoto: names.length > 0 && photos.some((p) => !p),
        missingUniqueDetails: !civ.uniqueUnitDetails || civ.uniqueUnitDetails.length === 0,
      };
    }),
  );

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 text-xl font-black">文明資料</h1>
          <p className="text-[12.5px] text-[#75705f]">
            {civs.length} 個文明，每筆對應 civs.ts 的一筆資料 ＋ data/civOverrides.json 的覆寫
          </p>
        </div>
      </div>
      <CivListTable rows={rows} />
    </div>
  );
}
