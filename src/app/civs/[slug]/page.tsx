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
  slugify,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import { splitArticleSections } from "@/lib/articleSections";
import WonderCastleViewer from "@/components/WonderCastleViewer";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import ScrollFadeBox from "@/components/ScrollFadeBox";
import ArticleAccordion from "@/components/ArticleAccordion";
import CollapsibleSection from "@/components/CollapsibleSection";
import NavLink from "@/components/NavLink";
import VisitedStamp from "@/components/VisitedStamp";
import TourInfoPlaceholder from "@/components/TourInfoPlaceholder";
import IconTooltip from "@/components/IconTooltip";
import PageTransition from "@/components/PageTransition";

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
  const wonder = getWonderByCivNameZh(civ.nameZh);
  const wonderLocation = wonder ? getWonderLocation(wonder.nameZh) : null;
  const wonderArticle = getWonderArticle(civ.nameEn);
  const realWonderPhoto = resolveCivRealWonderPhoto(civ.nameEn);
  const articleSections = wonderArticle ? splitArticleSections(wonderArticle) : null;

  const infoFieldsContent = (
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
  );

  return (
    <div className="min-h-screen bg-parchment p-4 sm:p-6 md:p-6 bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
      <div className="relative mx-auto w-full md:w-[94%] 2xl:h-full 2xl:w-[95%]">
        {/* 上/下一個文明：卡片外側翻頁箭頭，僅桌機顯示 */}
        <NavLink
          direction="prev"
          href={`/civs/${slugify(prevCiv.nameEn)}`}
          aria-label="上一個文明"
          title={`上一個文明：${prevCiv.nameZh}`}
          className="absolute -left-5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-border-gold bg-gold-dark text-lg text-white shadow-md transition-colors hover:bg-brown md:flex"
        >
          ‹
        </NavLink>
        <NavLink
          direction="next"
          href={`/civs/${slugify(nextCiv.nameEn)}`}
          aria-label="下一個文明"
          title={`下一個文明：${nextCiv.nameZh}`}
          className="absolute -right-5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-border-gold bg-gold-dark text-lg text-white shadow-md transition-colors hover:bg-brown md:flex"
        >
          ›
        </NavLink>
        <PageTransition>

          {/* 標題列：橫跨左右兩欄最上方，右側收攏為工具列群組 */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-gold px-4 py-4 sm:px-8 sm:py-5">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              {iconSrc ? (
                <FadeImage
                  src={iconSrc}
                  alt={`${civ.nameZh} 文明圖徽`}
                  width={44}
                  height={44}
                  className="h-9 w-9 shrink-0 object-contain sm:h-11 sm:w-11"
                />
              ) : (
                <span className="shrink-0 text-3xl sm:text-4xl">{civ.icon}</span>
              )}
              {wonder?.worldWonder && (
                <h1 className="truncate font-serif-tc text-base font-bold text-brown sm:text-2xl">
                  {wonder.worldWonder}
                </h1>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <h1 className="font-serif-tc text-xl font-bold text-brown sm:text-2xl">
                {civ.nameZh}
              </h1>
              <div className="flex items-center gap-2 border-l border-border-gold pl-3">
                <VisitedStamp nameEn={civ.nameEn} variant="toolbar" />
                <TourInfoPlaceholder />
                <IconTooltip label="回首頁">
                  <Link
                    href="/"
                    aria-label="回首頁"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-gold bg-gold-dark text-white shadow-md transition-colors hover:bg-brown"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden
                    >
                      <path d="M3 9.5 10 3l7 6.5" />
                      <path d="M5 8v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8" />
                      <path d="M8 17v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4" />
                    </svg>
                  </Link>
                </IconTooltip>
              </div>
            </div>
          </div>

          {/* 左：圖片／地圖／現存樣貌(6)　右：文明資訊／奇觀歷史(4) */}
          <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] 2xl:min-h-0 2xl:flex-1">
            <div className="relative flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0">
              <div className="min-h-0 flex-1 lg:pr-72">
                <WonderCastleViewer
                  wonderSrc={heroImage}
                  castleSrc={castleImage}
                  nameZh={civ.nameZh}
                  nameEn={civ.nameEn}
                  icon={civ.icon}
                  navSlot={<div />}
                />
              </div>

              {/* 文明圖徽小知識：滿版寬度，右緣對齊奇觀所在地／現存奇觀樣貌欄 */}
              {civ.iconTrivia && (
                <div className="flex shrink-0 items-start gap-2 rounded-lg border border-border-gold bg-white px-3 py-2">
                  <span aria-hidden className="mt-0.5 shrink-0 text-sm">
                    💡
                  </span>
                  <p className="text-xs leading-relaxed text-brown-soft sm:text-sm">
                    <span className="mr-1 font-semibold text-brown">
                      小知識：
                    </span>
                    {civ.iconTrivia}
                  </p>
                </div>
              )}

              {/* 奇觀所在地／現存奇觀樣貌：手機/平板並排兩欄，桌機浮在圖片右上角、堆疊成單欄 */}
              <div className="grid grid-cols-2 gap-3 lg:flex lg:w-64 lg:flex-col lg:absolute lg:right-4 lg:top-4 lg:z-10">
                <div>
                  <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
                    奇觀所在地
                  </h2>
                  <WonderMap coordinates={wonderLocation} />
                </div>
                <div>
                  <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
                    現存奇觀樣貌
                  </h2>
                  {realWonderPhoto ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-gold bg-parchment-panel">
                      <FadeImage
                        src={realWonderPhoto}
                        alt={`${wonder?.worldWonder ?? civ.nameZh} 現存樣貌`}
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 256px, 45vw"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded border border-dashed border-border-gold bg-parchment-panel px-3 text-center">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-6 w-6 text-brown-soft/50"
                        aria-hidden
                      >
                        <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
                        <circle cx="9" cy="10" r="1.6" />
                        <path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" />
                        <path d="M4 20l16-15" />
                      </svg>
                      <p className="text-[11px] leading-snug text-brown-soft/70 sm:text-xs">
                        無現存樣貌影像可考
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {/* 手機版翻頁列：pager 樣式，顯示上一個/下一個實際文明名稱；回首頁已併入頂部工具列。桌機改用卡片外側的翻頁箭頭與圖示按鈕 */}
              <div className="flex shrink-0 overflow-hidden rounded-lg border border-border-gold md:hidden">
                <NavLink
                  direction="prev"
                  href={`/civs/${slugify(prevCiv.nameEn)}`}
                  className="flex flex-1 flex-col gap-0.5 bg-white px-3 py-2 transition-colors hover:bg-parchment-panel"
                >
                  <span className="flex items-center gap-1 text-[10px] font-bold text-gold-dark">
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-2.5 w-2.5 shrink-0"
                      aria-hidden
                    >
                      <path d="M12.5 4 7 10l5.5 6" />
                    </svg>
                    上一個
                  </span>
                  <span className="truncate font-serif-tc text-sm font-bold text-brown">
                    {prevCiv.nameZh}
                  </span>
                </NavLink>
                <NavLink
                  direction="next"
                  href={`/civs/${slugify(nextCiv.nameEn)}`}
                  className="flex flex-1 flex-col items-end gap-0.5 border-l border-border-gold bg-white px-3 py-2 text-right transition-colors hover:bg-parchment-panel"
                >
                  <span className="flex items-center gap-1 text-[10px] font-bold text-gold-dark">
                    下一個
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-2.5 w-2.5 shrink-0"
                      aria-hidden
                    >
                      <path d="M7.5 4 13 10l-5.5 6" />
                    </svg>
                  </span>
                  <span className="truncate font-serif-tc text-sm font-bold text-brown">
                    {nextCiv.nameZh}
                  </span>
                </NavLink>
              </div>
            </div>

            <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
              {/* 文明資訊欄位：桌機維持常駐顯示；手機／平板時，有文章就併入下方摺疊卡片的「遊戲資訊」列，避免視覺分裂成兩塊，沒有文章才單獨摺疊 */}
              <div className="hidden shrink-0 2xl:block">{infoFieldsContent}</div>
              {!articleSections && (
                <div className="shrink-0 2xl:hidden">
                  <CollapsibleSection title="遊戲資訊" defaultOpen>
                    {infoFieldsContent}
                  </CollapsibleSection>
                </div>
              )}

              {/* 奇觀歷史與建築特色 / 文明特色：有文章時直接從文章自己的「一、」標題開始，不重複顯示區塊標題 */}
              {/* 手機／平板合併卡片時，這條分隔線改由卡片自己的邊框負責，外層不再多加一條、多留一段空白 */}
              <div
                className={
                  articleSections
                    ? "flex min-h-0 flex-col 2xl:border-t 2xl:border-border-gold 2xl:pt-6 2xl:flex-[5]"
                    : "flex min-h-0 flex-col border-t border-border-gold pt-6 2xl:flex-[5]"
                }
              >
                {!wonderArticle && (
                  <h2 className="mb-2 shrink-0 font-serif-tc text-lg font-bold text-brown">
                    文明特色
                  </h2>
                )}
                {articleSections ? (
                  <>
                    {/* 桌機（2xl+）：維持原本可捲動的整篇文章 */}
                    <ScrollFadeBox className="hidden 2xl:block 2xl:h-full">
                      <div className="prose-wonder max-w-none font-sans-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {wonderArticle}
                        </ReactMarkdown>
                      </div>
                    </ScrollFadeBox>

                    {/* 手機／平板（<2xl）：遊戲資訊＋文章章節放進同一張卡片，仿維基百科手機版 */}
                    <div className="2xl:hidden">
                      <ArticleAccordion
                        intro={articleSections.intro}
                        sections={articleSections.sections}
                        infoTitle="遊戲資訊"
                        infoContent={infoFieldsContent}
                      />
                    </div>
                  </>
                ) : (
                  <ScrollFadeBox className="h-[220px] sm:h-[260px] 2xl:h-full">
                    <p className="font-sans-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">{civ.desc}</p>
                  </ScrollFadeBox>
                )}
              </div>
            </div>
          </div>
        </PageTransition>
      </div>
    </div>
  );
}
