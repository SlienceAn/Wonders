import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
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
import { splitArticleSections } from "@/lib/articleSections";
import DetailImageBox from "@/components/DetailImageBox";
import DetailViewSwitch from "@/components/DetailViewSwitch";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import PreservationBadge from "@/components/PreservationBadge";
import ScrollFadeBox from "@/components/ScrollFadeBox";
import ArticleAccordion from "@/components/ArticleAccordion";
import NavLink from "@/components/NavLink";
import DetailToolbar from "@/components/DetailToolbar";
import PagerMiddleActions from "@/components/PagerMiddleActions";
import PageTransition from "@/components/PageTransition";
import KeyboardCivNav from "@/components/KeyboardCivNav";
import { articleMarkdownComponents } from "@/components/articleMarkdownComponents";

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

function TriviaCard({
  label,
  text,
  thumbSrc,
  thumbAlt,
}: {
  label: string;
  text: string;
  thumbSrc: string | null;
  thumbAlt: string;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-border-gold bg-white p-4">
      {thumbSrc && (
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md border border-border-gold bg-parchment-panel">
          <Image src={thumbSrc} alt={thumbAlt} fill className="object-contain p-0.5" sizes="44px" />
        </div>
      )}
      <div className="min-w-0">
        <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
          {label}
        </p>
        <p className="text-sm leading-relaxed text-brown-soft">{text}</p>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border-gold bg-white px-3 py-2">
      <p className="text-[11px] font-bold tracking-wide text-brown-soft">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-brown">{value}</p>
    </div>
  );
}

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
  const watermarkSrc = resolveCivWatermark(civ.nameEn);
  const wonder = getWonderByCivNameZh(civ.nameZh);
  const wonderLocation = wonder ? getWonderLocation(wonder.nameZh) : null;
  const wonderArticle = getWonderArticle(civ.nameEn);
  const realWonderPhoto = resolveCivRealWonderPhoto(civ.nameEn);
  const articleSections = wonderArticle ? splitArticleSections(wonderArticle) : null;
  // 所屬地區改顯示奇觀實際所在的現代國家／城市，沒有奇觀資料時退回文明的地區分類
  const location = wonder
    ? [wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")
    : civ.region;

  const historyContent = (
    <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] 2xl:min-h-0 2xl:flex-1">
      <div className="relative flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0">
        {wonder?.worldWonder && (
          <p className="flex shrink-0 items-baseline gap-1.5">
            <span className="font-serif-tc text-xs font-bold text-gold-dark">奇觀</span>
            <span className="truncate font-serif-tc text-base font-black text-brown sm:text-lg">
              {wonder.worldWonder}
            </span>
          </p>
        )}
        <div className="min-h-0 flex-1 lg:pr-72">
          <DetailImageBox
            src={heroImage}
            alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
            icon={civ.icon}
          />
        </div>

        {/* 奇觀所在地／現存奇觀樣貌：手機/平板並排兩欄，桌機浮在圖片右上角、堆疊成單欄 */}
        <div className="grid grid-cols-2 gap-3 lg:flex lg:w-64 lg:flex-col lg:absolute lg:right-4 lg:top-4 lg:z-10">
          <div>
            <h2 className="mb-2 truncate text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
              {location}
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
                {wonder?.preservationStatus && (
                  <PreservationBadge status={wonder.preservationStatus} />
                )}
              </div>
            ) : (
              <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded border border-dashed border-border-gold bg-parchment-panel px-3 text-center">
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
                {wonder?.preservationStatus && (
                  <PreservationBadge status={wonder.preservationStatus} onParchment />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
        <div className="flex min-h-0 flex-col 2xl:flex-[5]">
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
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={articleMarkdownComponents}
                  >
                    {wonderArticle}
                  </ReactMarkdown>
                </div>
              </ScrollFadeBox>

              {/* 手機／平板（<2xl）：仿維基百科手機版的章節摺疊清單 */}
              <div className="2xl:hidden">
                <ArticleAccordion intro={articleSections.intro} sections={articleSections.sections} />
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
  );

  const infoContent = (
    <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] 2xl:min-h-0 2xl:flex-1">
      <div className="relative flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0">
        <div className="min-h-0 flex-1">
          <DetailImageBox
            src={castleImage}
            alt={`${civ.nameZh} ${civ.nameEn} 城堡`}
            icon="🏰"
          />
        </div>

        {civ.castleReference && (
          <div className="shrink-0 rounded-lg border border-border-gold bg-white p-4">
            <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
              <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
              城堡考究 · 原型建築
            </p>
            <p className="text-sm leading-relaxed text-brown-soft">{civ.castleReference}</p>
          </div>
        )}

        <div className="grid shrink-0 grid-cols-2 gap-3">
          <StatBox label="文明分類" value={civ.civType} />
          <StatBox label="獨特單位" value={civ.uniqueUnit} />
          {civ.uniqueTechs && (
            <div className="col-span-2">
              <StatBox label="獨特科技" value={civ.uniqueTechs} />
            </div>
          )}
        </div>
      </div>

      <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
        {civ.iconTrivia && (
          <TriviaCard
            label="文明圖徽"
            text={civ.iconTrivia}
            thumbSrc={iconSrc}
            thumbAlt={`${civ.nameZh} 文明圖徽`}
          />
        )}
        {civ.watermarkTrivia && (
          <TriviaCard
            label="浮水印圖示"
            text={civ.watermarkTrivia}
            thumbSrc={watermarkSrc}
            thumbAlt={`${civ.nameZh} 浮水印圖示`}
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment sm:p-6 md:p-6 bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
      <div className="relative mx-auto w-full md:w-[94%] 2xl:h-full 2xl:w-[95%]">
        {/* 桌機：鍵盤左右方向鍵切換上一個／下一個文明 */}
        <KeyboardCivNav
          prevHref={`/civs/${slugify(prevCiv.nameEn)}`}
          nextHref={`/civs/${slugify(nextCiv.nameEn)}`}
        />
        {/* 上/下一個文明：卡片外側翻頁箭頭，僅桌機顯示 */}
        <NavLink
          direction="prev"
          href={`/civs/${slugify(prevCiv.nameEn)}`}
          replace
          aria-label="上一個文明"
          title={`上一個文明：${prevCiv.nameZh}`}
          className="absolute -left-5 top-1/2 z-10 hidden h-[46px] w-[46px] -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-border-gold bg-parchment-panel text-gold-dark shadow-[0_4px_10px_rgba(74,53,32,0.14)] transition-all hover:-translate-y-1/2 hover:scale-[1.06] hover:border-gold-dark hover:bg-gold-dark hover:text-white hover:shadow-[0_6px_14px_rgba(74,53,32,0.3)] md:flex"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden
          >
            <path d="M12.5 4 7 10l5.5 6" />
          </svg>
        </NavLink>
        <NavLink
          direction="next"
          href={`/civs/${slugify(nextCiv.nameEn)}`}
          replace
          aria-label="下一個文明"
          title={`下一個文明：${nextCiv.nameZh}`}
          className="absolute -right-5 top-1/2 z-10 hidden h-[46px] w-[46px] -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-border-gold bg-parchment-panel text-gold-dark shadow-[0_4px_10px_rgba(74,53,32,0.14)] transition-all hover:-translate-y-1/2 hover:scale-[1.06] hover:border-gold-dark hover:bg-gold-dark hover:text-white hover:shadow-[0_6px_14px_rgba(74,53,32,0.3)] md:flex"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden
          >
            <path d="M7.5 4 13 10l-5.5 6" />
          </svg>
        </NavLink>
        <PageTransition>

          {/* 標題列：文明名稱是主標，旁邊小標籤是文明分類；奇觀名稱改到奇觀歷史頁跟圖片放一起 */}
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
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h1 className="truncate font-serif-tc text-lg font-black text-brown sm:text-[26px]">
                  {civ.nameZh}
                  <span className="ml-1.5 text-sm font-medium text-brown-soft sm:text-base">
                    {civ.nameEn}
                  </span>
                </h1>
                <span className="shrink-0 truncate rounded-full border border-border-gold bg-parchment-header px-2.5 py-1 font-serif-tc text-xs font-bold text-gold-dark">
                  {civ.civType}
                </span>
              </div>
            </div>

            {/* 手機版已到訪／回首頁／跟團旅遊收進底部固定列；桌機直接排出可見的工具列按鈕，不再藏進漢堡選單 */}
            <div className="hidden shrink-0 md:block">
              <DetailToolbar nameEn={civ.nameEn} />
            </div>
          </div>

          <DetailViewSwitch
            defaultView={wonderArticle || wonder?.worldWonder ? "history" : "info"}
            historyContent={historyContent}
            infoContent={infoContent}
          />

          {/* 手機版底部留白：避開下方固定翻頁列的高度，避免遮住最後內容 */}
          <div className="h-[76px] shrink-0 md:hidden" aria-hidden />
        </PageTransition>

        {/* 手機版文明切換固定列：貼在螢幕底部，不管捲到哪一段都能切換，跟桌機版兩側浮動箭頭邏輯一致；
            中間加回首頁（方案 B：兩側縮成純箭頭＋文明名稱，回首頁那格放大最好按，因為是唯一離開瀏覽動線的出口）。
            刻意放在 PageTransition 外層，避免受它的進場位移動畫影響 fixed 定位 */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border-gold bg-parchment-header shadow-[0_-4px_14px_rgba(74,53,32,0.15)] md:hidden">
          <NavLink
            direction="prev"
            href={`/civs/${slugify(prevCiv.nameEn)}`}
            replace
            className="flex w-[20%] shrink-0 flex-col items-center justify-center gap-1.5 px-1 py-3.5 transition-colors hover:bg-white/40"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0 text-gold-dark"
              aria-hidden
            >
              <path d="M12.5 4 7 10l5.5 6" />
            </svg>
            <span className="w-full truncate text-center font-serif-tc text-[11px] font-bold text-brown">
              {prevCiv.nameZh}
            </span>
          </NavLink>

          <PagerMiddleActions nameEn={civ.nameEn} />

          <NavLink
            direction="next"
            href={`/civs/${slugify(nextCiv.nameEn)}`}
            replace
            className="flex w-[20%] shrink-0 flex-col items-center justify-center gap-1.5 px-1 py-3.5 transition-colors hover:bg-white/40"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0 text-gold-dark"
              aria-hidden
            >
              <path d="M7.5 4 13 10l-5.5 6" />
            </svg>
            <span className="w-full truncate text-center font-serif-tc text-[11px] font-bold text-brown">
              {nextCiv.nameZh}
            </span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}
