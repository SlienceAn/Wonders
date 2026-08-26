import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  civs,
  getCivBySlug,
  resolveCivCastle,
  resolveCivIcon,
  resolveCivImage,
  resolveCivWatermark,
  slugify,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import WonderCastleViewer from "@/components/WonderCastleViewer";

export function generateStaticParams() {
  return civs.map((civ) => ({ slug: slugify(civ.nameEn) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);
  return { title: civ ? `${civ.nameZh} ${civ.nameEn}` : "找不到文明" };
}

const infoFields = [
  { label: "文明分類", key: "civType" as const },
  { label: "所屬地區", key: "region" as const },
  { label: "建築風格", key: "architecture" as const },
  { label: "登場資料片", key: "expansion" as const },
  { label: "獨有單位", key: "uniqueUnit" as const },
];

export default async function CivDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);

  if (!civ) {
    notFound();
  }

  const currentIndex = civs.findIndex((c) => slugify(c.nameEn) === slug);
  const prevCiv = civs[(currentIndex - 1 + civs.length) % civs.length];
  const nextCiv = civs[(currentIndex + 1) % civs.length];

  const RECOMMENDED_COUNT = 9;
  const others = civs.filter((c) => slugify(c.nameEn) !== slug);
  const sameRegionFirst = [
    ...others.filter((c) => c.region === civ.region),
    ...others.filter((c) => c.region !== civ.region),
  ];
  const otherCivs = sameRegionFirst.slice(0, RECOMMENDED_COUNT);

  const heroImage = resolveCivImage(civ.nameEn);
  const castleImage = resolveCivCastle(civ.nameEn);
  const iconSrc = resolveCivIcon(civ.nameEn);
  const watermarkImage = resolveCivWatermark(civ.nameEn);
  const wonder = getWonderByCivNameZh(civ.nameZh);

  return (
    <div className="min-h-screen bg-parchment p-4 sm:p-6 md:p-10 bg-[url(/images/world.jpg)] bg-cover bg-center bg-no-repeat">
      <div className="relative overflow-hidden mx-auto max-w-6xl border border-border-gold bg-white shadow-sm">
        
        {/* 浮水印：依文明動態切換 */}
        {watermarkImage && (
          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-25 mix-blend-multiply">
            <div className="relative aspect-square w-2/3 max-w-3xl">
              <Image
                src={watermarkImage}
                alt=""
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 80vw, 1024px"
              />
            </div>
          </div>
        )}
        {/* 標題列 */}
        <div className="flex flex-col gap-3 border-b border-border-gold px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
          <div className="flex items-center gap-2 sm:gap-3">
            {iconSrc ? (
              <Image
                src={iconSrc}
                alt={`${civ.nameZh} 文明圖徽`}
                width={32}
                height={32}
                className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
              />
            ) : (
              <span className="text-2xl sm:text-3xl">{civ.icon}</span>
            )}
            <h1 className="font-serif-tc text-xl font-bold text-brown sm:text-2xl">
              {civ.nameZh}
            </h1>
            <span className="text-base italic text-brown-soft sm:text-lg">
              {civ.nameEn}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/civs/${slugify(prevCiv.nameEn)}`}
              className="rounded bg-gold-dark px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brown sm:px-4 sm:py-2 sm:text-sm"
            >
              ‹ 上一個文明
            </Link>
            <Link
              href={`/civs/${slugify(nextCiv.nameEn)}`}
              className="rounded bg-gold-dark px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brown sm:px-4 sm:py-2 sm:text-sm"
            >
              下一個文明 ›
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1 rounded bg-gold-dark px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brown sm:px-4 sm:py-2 sm:text-sm"
            >
              🚩 回首頁
            </Link>
          </div>
        </div>

        {/* 主圖 + 推薦文明 */}
        <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 md:p-8 lg:grid-cols-[1fr_320px]">
          <WonderCastleViewer
            wonderSrc={heroImage}
            castleSrc={castleImage}
            nameZh={civ.nameZh}
            nameEn={civ.nameEn}
            icon={civ.icon}
          />

          <aside>
            <h2 className="mb-3 text-center font-serif-tc text-lg font-bold text-brown">
              推薦文明
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {otherCivs.map((other) => {
                const thumbSrc = resolveCivImage(other.nameEn);
                return (
                  <Link
                    key={other.nameEn}
                    href={`/civs/${slugify(other.nameEn)}`}
                    className="relative flex aspect-square items-center justify-center transition-opacity hover:opacity-80 border border-border-gold"
                    title={`${other.nameZh} ${other.nameEn}`}
                  >
                    {thumbSrc ? (
                      <Image
                        src={thumbSrc}
                        alt={`${other.nameZh} ${other.nameEn}`}
                        fill
                        className="object-contain"
                        sizes="120px"
                      />
                    ) : (
                      <span className="text-2xl">{other.icon}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>

        {/* 文明資訊欄位 */}
        <div className="border-t border-border-gold px-4 py-4 sm:px-8 sm:py-6">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {infoFields.map((field) => (
              <div key={field.key} className="flex gap-2">
                <dt className="font-semibold text-brown">{field.label}：</dt>
                <dd className="text-brown-soft">{civ[field.key]}</dd>
              </div>
            ))}
            {wonder?.worldWonder && (
              <div className="flex gap-2 sm:col-span-2">
                <dt className="shrink-0 font-semibold text-brown">
                  世界奇觀原型：
                </dt>
                <dd className="text-brown-soft">
                  {wonder.worldWonder}
                  {wonder.modernCountry && `（${wonder.modernCountry}）`}
                  {wonder.constructionPeriod && `　${wonder.constructionPeriod}`}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* 文明特色說明 */}
        <div className="border-t border-border-gold px-4 py-4 sm:px-8 sm:py-6">
          <h2 className="mb-2 font-serif-tc text-lg font-bold text-brown">
            文明特色
          </h2>
          <p className="leading-relaxed text-brown-soft">{civ.desc}</p>
        </div>
      </div>
    </div>
  );
}
