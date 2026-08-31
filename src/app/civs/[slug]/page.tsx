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
import PreservationBadge from "@/components/PreservationBadge";
import ScrollFadeBox from "@/components/ScrollFadeBox";
import ArticleAccordion from "@/components/ArticleAccordion";
import CollapsibleSection from "@/components/CollapsibleSection";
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
  // 有奇觀名稱時，奇觀名稱才是頁面主標題（h1）；沒有時文明名稱退而擔任 h1，確保頁面一定有唯一標題
  const CivNameTag = wonder?.worldWonder ? "p" : "h1";
  // 所屬地區改顯示奇觀實際所在的現代國家／城市，沒有奇觀資料時退回文明的地區分類
  const location = wonder
    ? [wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")
    : civ.region;
  const infoFields = [
    { label: "文明分類", value: civ.civType },
    { label: "獨特單位", value: civ.uniqueUnit },
    { label: "獨特科技", value: civ.uniqueTechs },
  ];

  const infoFieldsContent = (
    <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
      {infoFields.map(
        (field) =>
          field.value && (
            <div key={field.label} className="flex gap-2">
              <dt className="shrink-0 font-semibold text-brown">{field.label}：</dt>
              <dd className="text-brown-soft">{field.value}</dd>
            </div>
          ),
      )}
    </dl>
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

          {/* 標題列：橫跨左右兩欄最上方，奇觀名稱跟文明名稱歸在一起放左側，右側是工具列 */}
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
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                {wonder?.worldWonder && (
                  <h1 className="truncate font-serif-tc text-lg font-black text-brown sm:text-[26px]">
                    {wonder.worldWonder}
                  </h1>
                )}
                <CivNameTag className="shrink-0 truncate rounded-full bg-parchment-header px-2.5 py-1 font-serif-tc text-xs font-bold text-brown">
                  {civ.nameZh}
                </CivNameTag>
              </div>
            </div>

            {/* 手機版已到訪／回首頁／跟團旅遊收進底部固定列；桌機直接排出可見的工具列按鈕，不再藏進漢堡選單 */}
            <div className="hidden shrink-0 md:block">
              <DetailToolbar nameEn={civ.nameEn} />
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

              {/* 文明圖徽小知識：滿版寬度，右緣對齊奇觀所在地／現存奇觀樣貌欄；2xl 改併入下方合併卡片 */}
              {civ.iconTrivia && (
                <div className="flex shrink-0 items-start gap-2 rounded-lg border border-border-gold bg-white px-3 py-2 2xl:hidden">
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

              {/* 2xl 專用：關於{文明}／文明圖徽／城堡考究，合併成一張卡片，取代原本分開的小知識框跟右欄遊戲資訊 */}
              <div className="hidden shrink-0 rounded-lg border border-border-gold bg-white p-4 2xl:block">
                <div>
                  <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
                    <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
                    關於{civ.nameZh}
                  </p>
                  <p className="text-sm leading-relaxed text-brown-soft">
                    {civ.nameZh}是一支{civ.civType}
                    {civ.uniqueUnit && `，獨有單位為${civ.uniqueUnit}`}
                    {civ.uniqueTechs && `，獨有科技為${civ.uniqueTechs}`}。
                  </p>
                </div>

                {civ.iconTrivia && (
                  <div className="mt-3.5">
                    <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
                      <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
                      文明圖徽
                    </p>
                    <p className="text-sm leading-relaxed text-brown-soft">{civ.iconTrivia}</p>
                  </div>
                )}

                {civ.watermarkTrivia && (
                  <div className="mt-3.5">
                    <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
                      <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
                      浮水印圖示
                    </p>
                    <p className="text-sm leading-relaxed text-brown-soft">{civ.watermarkTrivia}</p>
                  </div>
                )}

                {civ.castleReference && (
                  <div className="mt-3.5">
                    <p className="mb-1 flex items-center gap-1.5 font-serif-tc text-sm font-bold text-brown">
                      <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
                      城堡考究
                    </p>
                    <p className="text-sm leading-relaxed text-brown-soft">{civ.castleReference}</p>
                  </div>
                )}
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
                        <PreservationBadge
                          status={wonder.preservationStatus}
                          onParchment
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
              {/* 文明資訊欄位：手機／平板時，有文章就併入下方摺疊卡片的「遊戲資訊」列，避免視覺分裂成兩塊，沒有文章才單獨摺疊；
                  2xl 已併入左欄的合併卡片（關於{文明}／文明圖徽／城堡考究），右欄不再重複顯示 */}
              {!articleSections && (
                <div className="shrink-0 2xl:hidden">
                  <CollapsibleSection title="遊戲資訊">
                    {infoFieldsContent}
                  </CollapsibleSection>
                </div>
              )}

              {/* 奇觀歷史與建築特色 / 文明特色：有文章時直接從文章自己的「一、」標題開始，不重複顯示區塊標題 */}
              {/* 手機／平板合併卡片時，這條分隔線改由卡片自己的邊框負責，外層不再多加一條、多留一段空白；
                  2xl 現在是右欄最上方的內容，不需要再加頂部邊框跟留白 */}
              <div
                className={
                  articleSections
                    ? "flex min-h-0 flex-col 2xl:flex-[5]"
                    : "flex min-h-0 flex-col border-t border-border-gold pt-6 2xl:border-t-0 2xl:pt-0 2xl:flex-[5]"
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
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={articleMarkdownComponents}
                        >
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
