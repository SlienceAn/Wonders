import { notFound } from "next/navigation";
import Link from "next/link";
import {
  civs,
  getCivBySlug,
  getRawCivByNameEn,
  resolveCivIcon,
  resolveCivWatermark,
  resolveCivCastle,
  resolveCivUniqueUnit,
  resolveCivCastlePrototypes,
  resolveCivImage,
  resolveCivRealWonderPhoto,
} from "@/lib/civs";
import { overriddenKeysFor } from "@/lib/civOverrides";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { applyWonderOverride, overriddenWonderKeysFor } from "@/lib/wonderOverrides";
import { normalizeCivFormValues, normalizeWonderFormValues } from "@/lib/civFormValues";
import CivEditor from "@/components/admin/CivEditor";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminCivEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);
  if (!civ) notFound();

  const raw = getRawCivByNameEn(civ.nameEn) ?? civ;
  const rawWonder = getWonderByCivNameZh(civ.nameZh);
  const wonder = applyWonderOverride(civ.nameEn, rawWonder);

  const prototypeCount = civ.castlePrototypeNames?.length ?? 0;
  const uniqueUnitCount = civ.uniqueUnitDetails?.length ?? 0;

  const [prototypePhotos, uniqueUnitPhotos, icon, watermark, castle, wonderRender, realWonder] =
    await Promise.all([
      resolveCivCastlePrototypes(civ.nameEn, prototypeCount),
      resolveCivUniqueUnit(civ.nameEn, uniqueUnitCount),
      resolveCivIcon(civ.nameEn),
      resolveCivWatermark(civ.nameEn),
      resolveCivCastle(civ.nameEn),
      resolveCivImage(civ.nameEn),
      resolveCivRealWonderPhoto(civ.nameEn),
    ]);

  const index = civs.findIndex((c) => c.nameEn === civ.nameEn);

  return (
    <div>
      <div className="mb-1.5 text-xs font-bold text-[#75705f]">
        <Link href="/admin" className="hover:underline">
          文明資料
        </Link>{" "}
        ▸ {civ.nameZh}
      </div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-black">
            {civ.nameZh} <span className="text-[14px] font-medium text-[#75705f]">{civ.nameEn}</span>
          </h1>
          <p className="text-[12.5px] text-[#75705f]">civs.ts 第 {index + 1} 筆</p>
        </div>
        <Link
          href={`/civs/${slug}`}
          target="_blank"
          className="shrink-0 rounded-lg border border-[#dcd6c8] bg-white px-3.5 py-2 text-xs font-bold"
        >
          預覽頁面 →
        </Link>
      </div>

      <CivEditor
        nameZh={civ.nameZh}
        nameEn={civ.nameEn}
        base={normalizeCivFormValues(raw)}
        initial={normalizeCivFormValues(civ)}
        overriddenKeysInit={overriddenKeysFor(civ.nameEn)}
        wonderBase={normalizeWonderFormValues(rawWonder)}
        wonderInitial={normalizeWonderFormValues(wonder)}
        wonderOverriddenKeysInit={overriddenWonderKeysFor(civ.nameEn)}
        images={{
          icon,
          watermark,
          castle,
          uniqueUnit: uniqueUnitPhotos,
          prototypes: prototypePhotos,
          wonderRender,
          realWonder,
        }}
      />
    </div>
  );
}
