import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  civs,
  getCivBySlug,
  resolveCivCastle,
  resolveCivIcon,
  resolveCivImage,
  resolveCivRealWonderPhoto,
  resolveCivWatermark,
  slugify,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import WonderCastleViewer from "@/components/WonderCastleViewer";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import ScrollFadeBox from "@/components/ScrollFadeBox";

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

  const heroImage = resolveCivImage(civ.nameEn);
  const castleImage = resolveCivCastle(civ.nameEn);
  const iconSrc = resolveCivIcon(civ.nameEn);
  const watermarkImage = resolveCivWatermark(civ.nameEn);
  const wonder = getWonderByCivNameZh(civ.nameZh);
  const wonderLocation = wonder ? getWonderLocation(wonder.nameZh) : null;
  const wonderArticle = getWonderArticle(civ.nameEn);
  const realWonderPhoto = resolveCivRealWonderPhoto(civ.nameEn);

  return (
    <div className="min-h-screen bg-parchment p-4 sm:p-6 md:p-6 bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat lg:h-screen lg:overflow-hidden">
      <div className="relative mx-auto w-full lg:h-full lg:w-[95%]">
        {/* 上/下一個文明：卡片外側翻頁箭頭，僅桌機顯示 */}
        <Link
          href={`/civs/${slugify(prevCiv.nameEn)}`}
          aria-label="上一個文明"
          title={`上一個文明：${prevCiv.nameZh}`}
          className="absolute -left-5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border-gold bg-gold-dark text-lg text-white shadow-md transition-colors hover:bg-brown md:flex"
        >
          ‹
        </Link>
        <Link
          href={`/civs/${slugify(nextCiv.nameEn)}`}
          aria-label="下一個文明"
          title={`下一個文明：${nextCiv.nameZh}`}
          className="absolute -right-5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border-gold bg-gold-dark text-lg text-white shadow-md transition-colors hover:bg-brown md:flex"
        >
          ›
        </Link>
        {/* 回首頁：卡片外側純圖示按鈕，僅桌機顯示 */}
        <Link
          href="/"
          aria-label="回首頁"
          title="回首頁"
          className="absolute -right-3 -top-3 z-10 hidden h-9 w-9 items-center justify-center rounded-full border border-border-gold bg-gold-dark text-base text-white shadow-md transition-colors hover:bg-brown md:flex"
        >
          🏠
        </Link>

        <div className="animate-page-in relative flex flex-col overflow-hidden border border-border-gold bg-white shadow-sm lg:h-full">

          {/* 標題列：橫跨左右兩欄最上方 */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-gold px-4 py-4 sm:px-8 sm:py-5">
            <div className="flex items-center gap-2 sm:gap-3">
              {iconSrc ? (
                <FadeImage
                  src={iconSrc}
                  alt={`${civ.nameZh} 文明圖徽`}
                  width={32}
                  height={32}
                  className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
                />
              ) : (
                <span className="text-2xl sm:text-3xl">{civ.icon}</span>
              )}
              {wonder?.worldWonder && (
                <h1 className="font-serif-tc text-base font-bold text-brown sm:text-2xl">
                  {wonder.worldWonder}
                </h1>
              )}
            </div>
            <h1 className="font-serif-tc text-xl font-bold text-brown sm:text-2xl">
              {civ.nameZh}
            </h1>
          </div>

          {/* 左：圖片／地圖／現存樣貌(6)　右：文明資訊／奇觀歷史(4) */}
          <div className="grid grid-cols-1 lg:min-h-0 lg:flex-1 lg:grid-cols-[6fr_4fr]">
            <div className="relative flex flex-col gap-3 p-4 sm:p-5 md:p-5 lg:h-full lg:min-h-0">
              <div className="min-h-0 flex-1">
                <WonderCastleViewer
                  wonderSrc={heroImage}
                  castleSrc={castleImage}
                  nameZh={civ.nameZh}
                  nameEn={civ.nameEn}
                  icon={civ.icon}
                  navSlot={<div />}
                />
              </div>

              {/* 奇觀所在地／現存奇觀樣貌：放回右上，上下堆疊 */}
              <div className="w-20px h-200px absolute right-4">
                <div className="flex min-h-0 flex-col mb-2 lg:flex-[3]">
                  <h2 className="mb-2 shrink-0 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
                    奇觀所在地
                  </h2>
                  <div className="min-h-0 flex-1">
                    <WonderMap coordinates={wonderLocation} />
                  </div>
                </div>
                {realWonderPhoto && (
                  <div className="flex min-h-0 flex-col lg:flex-[3]">
                    <h2 className="mb-2 shrink-0 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
                      現存奇觀樣貌
                    </h2>
                    <div className="relative aspect-[4/3] min-h-0 flex-1 overflow-hidden rounded border border-border-gold bg-parchment-panel lg:aspect-auto">
                      <FadeImage
                        src={realWonderPhoto}
                        alt={`${wonder?.worldWonder ?? civ.nameZh} 現存樣貌`}
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 38vw, 45vw"
                      />
                    </div>
                  </div>
                )}
              </div>
              {/* 手機版沿用原本按鈕列；桌機改用卡片外側的翻頁箭頭與圖示按鈕 */}
              <div className="flex shrink-0 flex-wrap gap-1 justify-between md:hidden">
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
                  回首頁
                </Link>
              </div>
            </div>

            <div className="relative flex flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5 lg:h-full lg:min-h-0 lg:border-l lg:border-t-0">
              {/* 浮水印：只在右欄中心區塊顯示 */}
              {watermarkImage && (
                <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-25 mix-blend-multiply">
                  <div className="relative aspect-square w-2/3 max-w-xs">
                    <Image
                      src={watermarkImage}
                      alt=""
                      fill
                      className="object-contain"
                      sizes="(min-width: 1024px) 30vw, 60vw"
                    />
                  </div>
                </div>
              )}
              {/* 文明資訊欄位 */}
              <div className="shrink-0">
                <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
                  {infoFields.map((field) => (
                    <div key={field.key} className="flex gap-2">
                      <dt className="font-semibold text-brown">{field.label}：</dt>
                      <dd className="text-brown-soft">{civ[field.key]}</dd>
                    </div>
                  ))}
                  {wonder?.constructionPeriod && (
                    <div className="flex gap-2">
                      <dt className="font-semibold text-brown">建造時間：</dt>
                      <dd className="text-brown-soft">{wonder.constructionPeriod}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* 奇觀歷史與建築特色 / 文明特色 */}
              <div className="flex min-h-0 flex-col border-t border-border-gold pt-6 lg:flex-[5]">
                <h2 className="mb-2 shrink-0 font-serif-tc text-lg font-bold text-brown">
                  {wonderArticle ? "奇觀歷史與建築特色" : "文明特色"}
                </h2>
                <ScrollFadeBox className="h-[220px] sm:h-[260px] lg:h-full">
                  {wonderArticle ? (
                    <div className="prose-wonder max-w-none leading-relaxed text-brown-soft">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {wonderArticle}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="leading-relaxed text-brown-soft">{civ.desc}</p>
                  )}
                </ScrollFadeBox>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
