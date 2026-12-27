import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import {
  getCivBySlug,
  resolveCivImage,
  resolveCivRealWonderPhoto,
} from "@/lib/civs";
import {
  getWonderByCivNameZh,
  type PreservationStatus,
} from "@/lib/wonders";
import { applyWonderOverride } from "@/lib/wonderOverrides";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import { splitArticleSections } from "@/lib/articleSections";
import DetailImageBox from "@/components/DetailImageBox";
import HistoryViewTabs from "@/components/HistoryViewTabs";
import Lightbox from "@/components/Lightbox";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import PreservationBadge from "@/components/PreservationBadge";
import ArticleAccordion from "@/components/ArticleAccordion";
import {
  articleMarkdownComponents,
  createArticleMarkdownComponents,
  slugifyHeading,
} from "@/components/articleMarkdownComponents";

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
  const wonder = applyWonderOverride(civ.nameEn, getWonderByCivNameZh(civ.nameZh));
  return {
    title: `${wonder?.worldWonder ?? civ.nameZh}的奇觀歷史`,
    description: wonder
      ? `${wonder.worldWonder}——${[wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")}，${civ.nameZh} ${civ.nameEn}對應的世界奇觀建築史。`
      : civ.desc,
  };
}

// ============================================================================
// 平板／桌機版型的共用小元件。手機版（<lg）維持原本寫法不變，這幾個元件只在 lg 以上的
// 兩個版型區塊裡使用——平板橫向三卡一列、桌機直向側欄一欄，內容跟語意共用同一份元件，
// 只有外層排列方式不同。
// ============================================================================

// 側欄「遊戲內奇觀模型」：明講這是遊戲模型，不是現實照片，跟下面「現場照片」卡分清楚
function WonderModelCard({
  src,
  alt,
  icon,
}: {
  src: string | null;
  alt: string;
  icon: string;
}) {
  return (
    <div>
      <p className="mb-2 text-center font-sans-tc text-xs font-bold tracking-[0.1em] text-gold-dark">
        遊戲內奇觀模型
      </p>
      <div className="relative h-[150px] overflow-hidden rounded border border-border-gold bg-white">
        <DetailImageBox src={src} alt={alt} icon={icon} stretch />
      </div>
    </div>
  );
}

// 側欄「所在位置」：地圖紅點旁直接標示建築名稱（WonderMap 的 label），
// 下方只留簡短地名當輔助說明
function WonderLocationCard({
  location,
  coordinates,
  wonderName,
}: {
  location: string;
  coordinates: [number, number] | null;
  wonderName: string;
}) {
  return (
    <div>
      <p className="mb-2 text-center font-sans-tc text-xs font-bold tracking-[0.1em] text-gold-dark">
        所在位置
      </p>
      <Lightbox
        alt={`${location} 位置地圖`}
        triggerClassName="block w-full"
        full={
          <div className="mx-auto w-full max-w-xl">
            <WonderMap coordinates={coordinates} label={wonderName} />
          </div>
        }
        fullMaxWidthClassName="max-w-xl"
      >
        <WonderMap coordinates={coordinates} label={wonderName} />
      </Lightbox>
      <p className="mt-1.5 truncate text-center text-[12px] font-bold text-brown-soft">
        {location}
      </p>
    </div>
  );
}

// 側欄「保存狀況」：獨立一張卡、永遠顯示（只要有資料），跟下面「現場照片」拆開，
// 不會因為沒有照片就讓讀者誤以為古蹟本身狀況不明
function WonderPreservationCard({
  status,
}: {
  status?: PreservationStatus;
}) {
  if (!status) return null;
  return (
    <div>
      <p className="mb-2 text-center font-sans-tc text-xs font-bold tracking-[0.1em] text-gold-dark">
        保存狀況
      </p>
      <div className="flex flex-col items-center gap-1.5 rounded border border-border-gold bg-parchment-panel px-3 py-3">
        <PreservationBadge status={status} onParchment inline />
        <p className="text-center text-[10.5px] leading-snug text-brown-soft">
          依現存建築的修復與完整程度標示
        </p>
      </div>
    </div>
  );
}

// 側欄「現場照片」：跟保存狀況分開，缺照片時只寫一句低調的「暫缺」，不會跟保存狀況的
// 「完整」互相矛盾
function WonderPhotoCard({
  photoSrc,
  alt,
}: {
  photoSrc?: string;
  alt: string;
}) {
  return (
    <div>
      <p className="mb-2 text-center font-sans-tc text-xs font-bold tracking-[0.1em] text-gold-dark">
        現場照片
      </p>
      {photoSrc ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-gold bg-parchment-panel">
          <Lightbox
            alt={alt}
            triggerClassName="relative block h-full w-full"
            full={
              <Image
                src={photoSrc}
                alt={alt}
                fill
                className="object-contain"
                sizes="100vw"
              />
            }
            fullMaxWidthClassName="max-w-2xl"
          >
            <FadeImage
              src={photoSrc}
              alt={alt}
              fill
              className="object-cover"
              sizes="256px"
            />
          </Lightbox>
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
            className="h-5 w-5 text-brown-soft/50"
            aria-hidden
          >
            <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" />
          </svg>
          <p className="text-[11px] leading-snug text-brown-soft/70">
            實景照片暫缺
          </p>
        </div>
      )}
    </div>
  );
}

// 正文最上方：標題＋一段摘要（取自文章第一節的第一段）＋事實列
function WonderArticleHeader({
  wonderName,
  leadParagraph,
  location,
  period,
  preservationStatus,
}: {
  wonderName: string;
  leadParagraph: string | null;
  location: string;
  period: string;
  preservationStatus?: PreservationStatus;
}) {
  const facts = [
    { label: "所在地", value: location },
    ...(period ? [{ label: "興建年代", value: period }] : []),
  ];
  return (
    <div className="mb-5 shrink-0">
      <p className="mb-1.5 font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
        奇觀歷史 · WONDER HISTORY
      </p>
      <h1 className="font-sans-tc text-[26px] font-black leading-tight text-brown xl:text-[28px]">
        {wonderName}
      </h1>
      {leadParagraph && (
        <div className="prose-wonder mt-2.5 max-w-[680px] font-serif-tc text-[14.5px] leading-relaxed text-brown-soft [&>p]:mb-0 [&>p]:text-[14.5px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {leadParagraph}
          </ReactMarkdown>
        </div>
      )}
      <div className="mt-4 flex flex-wrap overflow-hidden rounded-lg border border-border-gold">
        {facts.map((fact, i) => (
          <div
            key={fact.label}
            className={`min-w-[110px] flex-1 bg-parchment-panel px-3.5 py-2.5 ${
              i > 0 ? "border-l border-border-gold" : ""
            }`}
          >
            <p className="text-[10px] font-bold text-brown-soft">
              {fact.label}
            </p>
            <p className="truncate text-[13px] font-bold text-brown">
              {fact.value}
            </p>
          </div>
        ))}
        {preservationStatus && (
          <div className="flex min-w-[110px] flex-1 items-center justify-center border-l border-border-gold bg-parchment-panel px-3.5 py-2.5">
            <PreservationBadge status={preservationStatus} onParchment inline />
          </div>
        )}
      </div>
    </div>
  );
}

// 正文上方的章節導覽：直接拿 articleSections 切出來的標題當錨點文字，跟
// articleMarkdownComponents 的 h2 id 用同一個 slugifyHeading 換算
function WonderSectionNav({
  headings,
  topClassName = "top-0",
  idPrefix = "",
}: {
  headings: string[];
  topClassName?: string;
  /** 跟同一份正文渲染時用的 idPrefix 對齊，見 articleMarkdownComponents.tsx 的說明 */
  idPrefix?: string;
}) {
  if (headings.length === 0) return null;
  return (
    <nav
      className={`sticky z-[1] -mx-1 mb-3 flex shrink-0 gap-1 overflow-x-auto border-b border-border-gold bg-white px-1 py-2.5 ${topClassName}`}
    >
      {headings.map((heading) => (
        <a
          key={heading}
          href={`#${slugifyHeading(heading, idPrefix)}`}
          className="shrink-0 rounded-full px-3.5 py-1.5 font-serif-tc text-[12.5px] font-bold text-brown-soft transition-colors duration-100 hover:bg-parchment-panel hover:text-brown active:scale-95"
        >
          {heading}
        </a>
      ))}
    </nav>
  );
}

// 正文摘要用文章第一節（依範本慣例是「概覽」）的第一段當導言
function getLeadParagraph(sectionBody: string): string | null {
  const firstBlock = sectionBody.split(/\n\s*\n/)[0]?.trim();
  return firstBlock || null;
}

export default async function CivHistoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);

  if (!civ) {
    notFound();
  }

  const [heroImage, realWonderPhoto] = await Promise.all([
    resolveCivImage(civ.nameEn),
    resolveCivRealWonderPhoto(civ.nameEn),
  ]);

  const wonder = applyWonderOverride(
    civ.nameEn,
    getWonderByCivNameZh(civ.nameZh),
  );
  const wonderLocation = wonder ? getWonderLocation(wonder.nameZh) : null;
  const wonderArticle = getWonderArticle(civ.nameEn);
  const articleSections = wonderArticle
    ? splitArticleSections(wonderArticle)
    : null;
  // 所屬地區改顯示奇觀實際所在的現代國家／城市，沒有奇觀資料時退回文明的地區分類
  const location = wonder
    ? [wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")
    : civ.region;

  const castleWord = civ.isChronicles ? "堡壘" : "城堡";

  const wonderName = wonder?.worldWonder ?? civ.nameZh;
  const wonderLeadParagraph = articleSections?.sections[0]
    ? getLeadParagraph(articleSections.sections[0].body)
    : null;
  const wonderSectionHeadings =
    articleSections?.sections.map((s) => s.heading) ?? [];

  return (
    <>
      {/* ============ 手機（<lg）：跟改版前完全一樣，不動 ============ */}
      <div className="lg:hidden">
        <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5">
          {wonder?.worldWonder && (
            <div className="shrink-0">
              <h2 className="truncate text-center font-sans-tc text-[26px] font-bold text-brown">
                {wonder.worldWonder}
              </h2>
            </div>
          )}
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <DetailImageBox
              src={heroImage}
              alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
              icon={civ.icon}
              stretch
            />
          </div>

          <div className="mx-auto grid w-full max-w-sm shrink-0 grid-cols-2 gap-3 sm:max-w-md">
            <div>
              <h2 className="mb-2 truncate text-center font-sans-tc text-sm font-bold text-brown sm:text-base">
                {location}
              </h2>
              <Lightbox
                alt={`${location} 位置地圖`}
                triggerClassName="block w-full"
                full={
                  <div className="mx-auto w-full max-w-xl">
                    <WonderMap coordinates={wonderLocation} />
                  </div>
                }
                fullMaxWidthClassName="max-w-xl"
              >
                <WonderMap coordinates={wonderLocation} />
              </Lightbox>
            </div>
            <div>
              <h2 className="mb-2 text-center font-sans-tc text-sm font-bold text-brown sm:text-base">
                現存奇觀樣貌
              </h2>
              {realWonderPhoto ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-gold bg-parchment-panel">
                  <Lightbox
                    alt={`${wonderName} 現存樣貌`}
                    triggerClassName="relative block h-full w-full"
                    full={
                      <Image
                        src={realWonderPhoto}
                        alt={`${wonderName} 現存樣貌`}
                        fill
                        className="object-contain"
                        sizes="100vw"
                      />
                    }
                    fullMaxWidthClassName="max-w-2xl"
                  >
                    <FadeImage
                      src={realWonderPhoto}
                      alt={`${wonderName} 現存樣貌`}
                      fill
                      className="object-cover"
                      sizes="45vw"
                    />
                  </Lightbox>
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

        <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5">
          <div className="flex flex-col">
            {!wonderArticle && (
              <div className="mb-2 shrink-0">
                <h2 className="font-sans-tc text-lg font-bold text-brown">
                  文明特色
                </h2>
              </div>
            )}
            {articleSections ? (
              <ArticleAccordion
                intro={articleSections.intro}
                sections={articleSections.sections}
              />
            ) : (
              <p className="font-serif-tc text-[15px] leading-relaxed text-brown-soft">
                {civ.desc}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ============ 平板（lg〜<2xl）：側欄橫向三卡一列，正文全寬、跟著整頁捲動 ============ */}
      <div className="hidden lg:flex lg:flex-col lg:gap-4 lg:bg-parchment-panel lg:p-6 2xl:hidden">
        <HistoryViewTabs buildingWord={castleWord} castleHref={`/civs/${slug}/castle`} />
        <div className="grid grid-cols-3 gap-4 rounded-xl border border-border-gold bg-white p-5 shadow-sm">
          <WonderModelCard
            src={heroImage}
            alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
            icon={civ.icon}
          />
          <WonderLocationCard
            location={location}
            coordinates={wonderLocation}
            wonderName={wonderName}
          />
          <div className="flex flex-col gap-3">
            <WonderPreservationCard status={wonder?.preservationStatus} />
            <WonderPhotoCard
              photoSrc={realWonderPhoto ?? undefined}
              alt={`${wonderName} 現存樣貌`}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border-gold bg-white p-6 shadow-sm sm:p-7">
          <WonderArticleHeader
            wonderName={wonderName}
            leadParagraph={wonderLeadParagraph}
            location={location}
            period={wonder?.constructionPeriod ?? ""}
            preservationStatus={wonder?.preservationStatus}
          />
          {articleSections ? (
            <>
              <WonderSectionNav
                headings={wonderSectionHeadings}
                topClassName="top-16"
                idPrefix="tablet-"
              />
              <div className="prose-wonder max-w-[680px] font-serif-tc text-[15px] leading-relaxed text-brown-soft">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={createArticleMarkdownComponents("tablet-")}
                >
                  {wonderArticle}
                </ReactMarkdown>
              </div>
            </>
          ) : (
            <p className="font-serif-tc text-[15px] leading-relaxed text-brown-soft">
              {civ.desc}
            </p>
          )}
        </div>
      </div>

      {/* ============ 桌機（2xl+）：側欄固定窄欄＋正文並排 ============ */}
      <div className="hidden 2xl:flex 2xl:flex-col 2xl:bg-parchment-panel 2xl:p-6">
        <div className="2xl:grid 2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)] 2xl:items-start 2xl:gap-4">
          <div className="2xl:flex 2xl:flex-col 2xl:gap-4">
            <HistoryViewTabs buildingWord={castleWord} castleHref={`/civs/${slug}/castle`} />
            <div className="flex flex-col gap-5 rounded-xl border border-border-gold bg-white p-6 shadow-sm">
              <WonderModelCard
                src={heroImage}
                alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
                icon={civ.icon}
              />
              <WonderLocationCard
                location={location}
                coordinates={wonderLocation}
                wonderName={wonderName}
              />
              <WonderPreservationCard status={wonder?.preservationStatus} />
              <WonderPhotoCard
                photoSrc={realWonderPhoto ?? undefined}
                alt={`${wonderName} 現存樣貌`}
              />
            </div>
          </div>

          <div className="relative flex flex-col rounded-xl border border-border-gold bg-white p-6 shadow-sm sm:p-7">
            <WonderArticleHeader
              wonderName={wonderName}
              leadParagraph={wonderLeadParagraph}
              location={location}
              period={wonder?.constructionPeriod ?? ""}
              preservationStatus={wonder?.preservationStatus}
            />
            {articleSections ? (
              <>
                <WonderSectionNav headings={wonderSectionHeadings} topClassName="top-0" />
                <div className="prose-wonder max-w-[680px] font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={articleMarkdownComponents}
                  >
                    {wonderArticle}
                  </ReactMarkdown>
                </div>
              </>
            ) : (
              <p className="font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                {civ.desc}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
