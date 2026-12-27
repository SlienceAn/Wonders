import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import {
  civs,
  getCivBySlug,
  resolveCivImage,
  resolveCivRealWonderPhoto,
  slugify,
} from "@/lib/civs";
import type { PreservationStatus } from "@/lib/wonders";
import { getCivWonder } from "@/lib/wonderOverrides";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import { splitArticleSections } from "@/lib/articleSections";
import DetailImageBox from "@/components/DetailImageBox";
import HistoryViewTabs from "@/components/HistoryViewTabs";
import Lightbox from "@/components/Lightbox";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import PreservationBadge from "@/components/PreservationBadge";
import ChapterNav from "@/components/ChapterNav";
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
  const wonder = getCivWonder(civ);
  return {
    title: `${wonder?.worldWonder ?? civ.nameZh}的奇觀歷史`,
    description: wonder
      ? `${wonder.worldWonder}——${[wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")}，${civ.nameZh} ${civ.nameEn}對應的世界奇觀建築史。`
      : civ.desc,
  };
}

// ============================================================================
// 平板／桌機版型（lg+）的共用小元件；跟手機版（<lg，各自獨立排版）共用語意但
// 各自排版，見下方主要 return。
// ============================================================================

// 「遊戲內奇觀模型」小卡：明講這是遊戲模型，不是現實照片，跟下面「現存樣貌」分清楚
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
      <div className="relative h-[200px] overflow-hidden rounded border border-border-gold bg-white">
        <DetailImageBox src={src} alt={alt} icon={icon} stretch />
      </div>
    </div>
  );
}

// 「現存樣貌」小卡：跟保存狀況徽章脫鉤（原則四）——缺照片只寫一句低調的「暫缺」，
// 不會跟保存狀況的「完整」互相矛盾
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
        現存樣貌
      </p>
      {photoSrc ? (
        <div className="relative h-[200px] overflow-hidden rounded border border-border-gold bg-parchment-panel">
          <Lightbox
            alt={alt}
            triggerClassName="relative block h-full w-full"
            full={
              <Image src={photoSrc} alt={alt} fill className="object-contain" sizes="100vw" />
            }
            fullMaxWidthClassName="max-w-2xl"
          >
            <FadeImage src={photoSrc} alt={alt} fill className="object-cover" sizes="400px" />
          </Lightbox>
        </div>
      ) : (
        <div className="flex h-[200px] flex-col items-center justify-center gap-1.5 rounded border border-dashed border-border-gold bg-parchment-panel px-3 text-center">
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
          </svg>
          <p className="text-[11px] leading-snug text-brown-soft/70">現存樣貌影像待補</p>
        </div>
      )}
    </div>
  );
}

// 側欄「所在位置」：地圖紅點旁直接標示建築名稱（WonderMap 的 label）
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
    <div className="rounded-xl border border-border-gold bg-white p-4 shadow-sm">
      <p className="mb-2.5 px-2 font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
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

// 正文最上方：標題＋保存狀態徽章＋一列 meta（所在地／興建年代／對應文明）＋摘要
function WonderArticleHeader({
  wonderName,
  leadParagraph,
  location,
  period,
  civNameZh,
  preservationStatus,
}: {
  wonderName: string;
  leadParagraph: string | null;
  location: string;
  period: string;
  civNameZh: string;
  preservationStatus?: PreservationStatus;
}) {
  const meta = [location, period ? `建於${period}` : null, `對應文明：${civNameZh}`].filter(
    Boolean,
  );
  return (
    <div className="mb-5">
      <p className="mb-1.5 font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
        奇觀歷史 · WONDER HISTORY
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-sans-tc text-[28px] font-black leading-tight text-brown xl:text-[30px]">
          {wonderName}
        </h1>
        {preservationStatus && <PreservationBadge status={preservationStatus} onParchment inline />}
      </div>
      <p className="mt-1.5 text-sm text-brown-soft">{meta.join(" · ")}</p>
      {leadParagraph && (
        <div className="prose-wonder mt-3 max-w-[680px] font-serif-tc text-[14.5px] leading-relaxed text-brown-soft [&>p]:mb-0 [&>p]:text-[14.5px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{leadParagraph}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

// 手機版章節導覽：頂部橫捲 pill 列，跟桌機版右側 sticky 清單同一套資料，只是排列
// 方式換成橫向——窄螢幕沒有側欄空間，但正文一樣全展開不摺疊（P4）。手機／桌機兩份
// 正文用 CSS hidden/block 切換顯示，其實都在 DOM 裡，標題 id 要各自帶不同 idPrefix
// 才不會互相打架（見 articleMarkdownComponents.tsx 的說明）
function MobileChapterPillNav({
  headings,
  idPrefix,
}: {
  headings: string[];
  idPrefix: string;
}) {
  if (headings.length === 0) return null;
  return (
    <nav className="sticky top-0 z-[1] -mx-1 mb-3 flex shrink-0 gap-1 overflow-x-auto border-b border-border-gold bg-white px-1 py-2.5">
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

// 預估閱讀時間：中文抓字數（含標點）÷ 400 字/分鐘，四捨五入到分鐘，至少 1 分鐘
function estimateReadingMinutes(article: string): number {
  const charCount = article.replace(/\s/g, "").length;
  return Math.max(1, Math.round(charCount / 400));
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

  const wonder = getCivWonder(civ);
  const wonderLocation = wonder ? getWonderLocation(wonder.nameZh) : null;
  const wonderArticle = getWonderArticle(civ.nameEn);
  const articleSections = wonderArticle ? splitArticleSections(wonderArticle) : null;
  // 所屬地區改顯示奇觀實際所在的現代國家／城市，沒有奇觀資料時退回文明的地區分類
  const location = wonder
    ? [wonder.modernCountry, wonder.modernCity].filter(Boolean).join("，")
    : civ.region;

  const castleWord = civ.isChronicles ? "堡壘" : "城堡";

  const wonderName = wonder?.worldWonder ?? civ.nameZh;
  const wonderLeadParagraph = articleSections?.sections[0]
    ? getLeadParagraph(articleSections.sections[0].body)
    : null;
  const wonderSectionHeadings = articleSections?.sections.map((s) => s.heading) ?? [];
  const readingMinutes = wonderArticle ? estimateReadingMinutes(wonderArticle) : null;

  // 文末「上一文明奇觀／下一文明奇觀」串讀連結：鼓勵連續閱讀，跟換文明的其他導覽
  // （鍵盤／滑動）共用同一組 prevCiv／nextCiv，但這裡固定跳去 history 視角
  const currentIndex = civs.findIndex((c) => slugify(c.nameEn) === slug);
  const prevCiv = civs[(currentIndex - 1 + civs.length) % civs.length];
  const nextCiv = civs[(currentIndex + 1) % civs.length];
  const prevWonder = getCivWonder(prevCiv);
  const nextWonder = getCivWonder(nextCiv);

  return (
    <>
      {/* ============ 手機（<lg）：圖＋速覽維持原樣，正文改全展開＋頂部橫捲章節 pill
          （解 P4：手風琴摺疊等於把書釘起來，拿掉摺疊、靠章節導覽幫讀者定位） ============ */}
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
                    <PreservationBadge status={wonder.preservationStatus} onParchment />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5">
          {articleSections ? (
            <>
              <MobileChapterPillNav headings={wonderSectionHeadings} idPrefix="mobile-" />
              {readingMinutes && (
                <p className="text-xs text-brown-soft/80">預估閱讀時間 {readingMinutes} 分鐘</p>
              )}
              <div className="prose-wonder max-w-none font-serif-tc text-[15px] leading-relaxed text-brown-soft">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={createArticleMarkdownComponents("mobile-")}
                >
                  {wonderArticle}
                </ReactMarkdown>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-sans-tc text-lg font-bold text-brown">文明特色</h2>
              <p className="font-serif-tc text-[15px] leading-relaxed text-brown-soft">
                {civ.desc}
              </p>
            </>
          )}
        </div>
      </div>

      {/* ============ 平板／桌機（lg+）：統一一套版型，不再分斷點各自排一次——
          正文＋右側 sticky 章節導覽／地圖，取代原本桌機專屬的鎖高內捲側欄 ============ */}
      <div className="hidden lg:block lg:bg-parchment-panel lg:p-6">
        <div className="mb-5 flex items-start gap-4">
          <HistoryViewTabs buildingWord={castleWord} castleHref={`/civs/${slug}/castle`} />
        </div>

        <div className="mb-5 grid grid-cols-2 gap-4 rounded-xl border border-border-gold bg-white p-5 shadow-sm">
          <WonderModelCard
            src={heroImage}
            alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
            icon={civ.icon}
          />
          <WonderPhotoCard photoSrc={realWonderPhoto ?? undefined} alt={`${wonderName} 現存樣貌`} />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-4">
          <div className="rounded-xl border border-border-gold bg-white p-6 shadow-sm sm:p-7">
            <WonderArticleHeader
              wonderName={wonderName}
              leadParagraph={wonderLeadParagraph}
              location={location}
              period={wonder?.constructionPeriod ?? ""}
              civNameZh={civ.nameZh}
              preservationStatus={wonder?.preservationStatus}
            />
            {articleSections ? (
              <>
                {readingMinutes && (
                  <p className="mb-4 text-xs text-brown-soft/80">
                    預估閱讀時間 {readingMinutes} 分鐘
                  </p>
                )}
                <div className="prose-wonder max-w-[680px] font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={articleMarkdownComponents}>
                    {wonderArticle}
                  </ReactMarkdown>
                </div>
              </>
            ) : (
              <p className="font-serif-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                {civ.desc}
              </p>
            )}

            {/* 文末串讀連結：鼓勵連續閱讀，固定跳去下一／上一文明的奇觀歷史視角 */}
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-dashed border-border-gold pt-5 text-sm">
              <a
                href={`/civs/${slugify(prevCiv.nameEn)}/history`}
                className="group flex min-w-0 flex-1 items-center gap-1.5 text-brown-soft transition-colors hover:text-brown"
              >
                <span aria-hidden>←</span>
                <span className="truncate">
                  上一文明奇觀：{prevWonder?.worldWonder ?? prevCiv.nameZh}
                </span>
              </a>
              <a
                href={`/civs/${slugify(nextCiv.nameEn)}/history`}
                className="group flex min-w-0 flex-1 items-center justify-end gap-1.5 text-right text-brown-soft transition-colors hover:text-brown"
              >
                <span className="truncate">
                  下一文明奇觀：{nextWonder?.worldWonder ?? nextCiv.nameZh}
                </span>
                <span aria-hidden>→</span>
              </a>
            </div>
          </div>

          <aside className="sticky top-[88px] flex flex-col gap-4">
            {articleSections && <ChapterNav headings={wonderSectionHeadings} />}
            <WonderLocationCard
              location={location}
              coordinates={wonderLocation}
              wonderName={wonderName}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
