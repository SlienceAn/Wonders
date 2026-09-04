import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import {
  civs,
  getCivBySlug,
  resolveCivCastle,
  resolveCivCastlePrototype,
  resolveCivIcon,
  resolveCivImage,
  resolveCivRealWonderPhoto,
  resolveCivUniqueUnit,
  resolveCivWatermark,
  slugify,
  type UniqueEntry,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import { splitArticleSections } from "@/lib/articleSections";
import DetailImageBox from "@/components/DetailImageBox";
import Lightbox from "@/components/Lightbox";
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
import SwipeCivNav from "@/components/SwipeCivNav";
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

// 遊戲資訊頁右欄整合成一張卡片，內部用虛線分隔小節（而不是每段各自一張獨立卡片），
// 讀起來像一份完整的文明介紹；外層再包 ScrollFadeBox 讓桌機固定高度版面下也能捲動看到全部內容
function InfoSheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-col 2xl:h-full">
      <ScrollFadeBox className="2xl:h-full">
        <div
          className="flex flex-col font-sans-tc
            [&>section]:mb-3.5 [&>section]:border-b [&>section]:border-dashed [&>section]:border-border-gold [&>section]:pb-3.5
            [&>section:last-child]:mb-0 [&>section:last-child]:border-b-0 [&>section:last-child]:pb-0"
        >
          {children}
        </div>
      </ScrollFadeBox>
    </div>
  );
}

function InfoSection({ heading, children }: { heading?: string; children: React.ReactNode }) {
  return (
    <section>
      {heading && (
        <p className="mb-2 flex items-center gap-1.5 font-serif-tc text-base font-black text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark" />
          {heading}
        </p>
      )}
      {children}
    </section>
  );
}

function TriviaSection({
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
    <InfoSection heading={label}>
      <div className="flex gap-3.5">
        {thumbSrc && (
          <div className="relative h-[104px] w-[104px] shrink-0">
            <Image src={thumbSrc} alt={thumbAlt} fill className="object-contain" sizes="104px" />
          </div>
        )}
        <p className="text-base leading-relaxed text-brown-soft">{text}</p>
      </div>
    </InfoSection>
  );
}

// 圖片在上、文字在下：圖片大小不受文字行數限制，能放到最大
function WatermarkSection({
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
    <InfoSection heading={label}>
      <div className="flex flex-col gap-1.5">
        {thumbSrc && (
          <div className="relative mx-auto h-44 w-full max-w-[300px] shrink-0">
            <Image src={thumbSrc} alt={thumbAlt} fill className="object-contain" sizes="300px" />
          </div>
        )}
        <p className="text-base leading-relaxed text-brown-soft">{text}</p>
      </div>
    </InfoSection>
  );
}

// 文明對應的真實歷史帝國／王朝：單一原型時清單只有一行，多個原型（如孟加拉橫跨四個朝代）
// 依時間先後列成小清單，下面接一段整合說明講清楚彼此的關係，而不是逐條分別寫說明
function HistoricalBasisSection({
  entries,
  note,
}: {
  entries: { nameZh: string; nameEn: string; period: string }[];
  note: string;
}) {
  return (
    <InfoSection heading="文明原型">
      <div className="mb-2 flex flex-col gap-1">
        {entries.map((entry) => (
          <div key={entry.nameZh} className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-serif-tc font-black text-brown">{entry.nameZh}</span>
            <span className="font-mono text-xs text-gold-dark">{entry.nameEn}</span>
            <span className="text-xs text-brown-soft">· {entry.period}</span>
          </div>
        ))}
      </div>
      <p className="text-base leading-relaxed text-brown-soft">{note}</p>
    </InfoSection>
  );
}

function DescQuoteSection({ text }: { text: string }) {
  return (
    <section>
      <div className="relative mb-1 px-8 py-7">
        <span
          aria-hidden
          className="absolute left-1 top-1 font-serif-tc text-4xl font-black leading-none text-gold-light"
        >
          “
        </span>
        <p className="text-base italic leading-relaxed text-brown">{text}</p>
        <span
          aria-hidden
          className="absolute bottom-1 right-1 font-serif-tc text-4xl font-black leading-none text-gold-light"
        >
          ”
        </span>
      </div>
      <p className="text-right text-xs font-bold text-brown-soft">— 文明簡介</p>
    </section>
  );
}

// 右上角浮動小卡：城堡遊戲圖片的縮小版預覽，跟奇觀歷史頁的「地圖」小卡同一個位置／尺寸
function CastlePreviewCard({ castleImage, castleAlt }: { castleImage: string | null; castleAlt: string }) {
  return (
    <div>
      <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
        遊戲預覽圖
      </h2>
      <div className="overflow-hidden rounded border border-border-gold bg-parchment-panel">
        <div className="relative aspect-[4/3]">
          {castleImage ? (
            <Lightbox
              alt={`${castleAlt}遊戲預覽圖`}
              triggerClassName="relative block h-full w-full"
              full={
                <Image src={castleImage} alt={castleAlt} fill className="object-contain" sizes="100vw" />
              }
              fullMaxWidthClassName="max-w-2xl"
            >
              <Image
                src={castleImage}
                alt={castleAlt}
                fill
                className="object-contain"
                sizes="(min-width: 1024px) 256px, 45vw"
              />
            </Lightbox>
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">🏰</div>
          )}
        </div>
      </div>
    </div>
  );
}

// 右上角浮動小卡：原型建築真實照片，跟奇觀歷史頁的「現存奇觀樣貌」小卡同一個位置／尺寸／
// 佔位樣式，沒有照片可考時顯示虛線佔位區塊，不整組隱藏
function CastlePrototypeCard({
  prototypePhoto,
  prototypeAlt,
}: {
  prototypePhoto: string | null;
  prototypeAlt: string;
}) {
  return (
    <div>
      <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
        原型建築樣貌
      </h2>
      {prototypePhoto ? (
        <Lightbox
          alt={prototypeAlt}
          triggerClassName="relative block aspect-[4/3] w-full overflow-hidden rounded border border-border-gold bg-parchment-panel"
          full={
            <Image src={prototypePhoto} alt={prototypeAlt} fill className="object-contain" sizes="100vw" />
          }
          fullMaxWidthClassName="max-w-2xl"
        >
          <Image
            src={prototypePhoto}
            alt={prototypeAlt}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 256px, 45vw"
          />
        </Lightbox>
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
            無原型建築樣貌影像可考
          </p>
        </div>
      )}
    </div>
  );
}

// civBonuses／teamBonus 文字中用 **關鍵字** 標記重點，這裡轉成標色的 <strong>
function renderHighlighted(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) =>
    chunk.startsWith("**") && chunk.endsWith("**") ? (
      <strong key={i} className="font-bold text-gold-dark">
        {chunk.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{chunk}</span>
    ),
  );
}

function UniqueEntryRow({ icon, entry }: { icon: React.ReactNode; entry: UniqueEntry }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className="flex h-12 w-12 shrink-0 items-center justify-center text-2xl"
      >
        {icon}
      </span>
      <p className="text-base leading-relaxed text-brown-soft">
        <span className="font-bold text-brown">{entry.name}</span>
        {entry.nameEn && <span className="text-brown-soft">（{entry.nameEn}）</span>}
        ：{entry.effect}
      </p>
    </li>
  );
}

function UniqueUnitSection({
  uniqueUnit,
  uniqueUnitDetails,
  iconSrc,
}: {
  uniqueUnit: string;
  uniqueUnitDetails?: UniqueEntry[];
  iconSrc: string | null;
}) {
  return (
    <InfoSection heading="獨特單位">
      {uniqueUnitDetails ? (
        <ul className="flex flex-col gap-2">
          {uniqueUnitDetails.map((unit, i) => (
            <UniqueEntryRow
              key={i}
              icon={
                iconSrc ? (
                  <Image
                    src={iconSrc}
                    alt={unit.name}
                    width={48}
                    height={48}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  "🏹"
                )
              }
              entry={unit}
            />
          ))}
        </ul>
      ) : (
        <p className="text-base text-brown-soft">{uniqueUnit}</p>
      )}
    </InfoSection>
  );
}

function UniqueTechsSection({
  uniqueTechs,
  uniqueTechDetails,
}: {
  uniqueTechs?: string;
  uniqueTechDetails?: UniqueEntry[];
}) {
  if (!uniqueTechs && !uniqueTechDetails) return null;
  return (
    <InfoSection heading="獨特科技">
      {uniqueTechDetails ? (
        <ul className="flex flex-col gap-2">
          {uniqueTechDetails.map((tech, i) => (
            <UniqueEntryRow
              key={i}
              icon={
                <Image
                  src={i % 2 === 0 ? "/images/UniqueTechCastle-DE.webp" : "/images/UniqueTechImperialDE.webp"}
                  alt={i % 2 === 0 ? "城堡時代科技" : "帝王時代科技"}
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              }
              entry={tech}
            />
          ))}
        </ul>
      ) : (
        <p className="text-base text-brown-soft">{uniqueTechs}</p>
      )}
    </InfoSection>
  );
}

function CivBonusesSection({ civBonuses }: { civBonuses?: string[] }) {
  if (!civBonuses) return null;
  return (
    <InfoSection heading="文明加成">
      <ul className="flex flex-col gap-1.5">
        {civBonuses.map((bonus, i) => (
          <li key={i} className="flex items-baseline gap-2 text-base leading-relaxed text-brown-soft">
            <span aria-hidden className="text-[6px] text-gold-dark">●</span>
            <span>{renderHighlighted(bonus)}</span>
          </li>
        ))}
      </ul>
    </InfoSection>
  );
}

function TeamBonusSection({ teamBonus }: { teamBonus?: string }) {
  if (!teamBonus) return null;
  return (
    <InfoSection heading="團隊加成">
      <p className="text-base leading-relaxed text-brown-soft">{renderHighlighted(teamBonus)}</p>
    </InfoSection>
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
  const castlePrototypePhoto = resolveCivCastlePrototype(civ.nameEn);
  const uniqueUnitIconSrc = resolveCivUniqueUnit(civ.nameEn);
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
    <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)] 2xl:min-h-0 2xl:flex-1">
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0">
        {wonder?.worldWonder && (
          <h2 className="shrink-0 truncate text-center font-serif-tc text-[26px] font-bold text-brown">
            {wonder.worldWonder}
          </h2>
        )}
        <div className="min-h-0 flex-1">
          <DetailImageBox
            src={heroImage}
            alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
            icon={civ.icon}
            stretch
          />
        </div>

        {/* 奇觀所在地／現存奇觀樣貌：固定在大圖下方，手機/平板/桌機都並排兩欄 */}
        <div className="mx-auto grid w-full max-w-sm shrink-0 grid-cols-2 gap-3 sm:max-w-md">
          <div>
            <h2 className="mb-2 truncate text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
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
            <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base">
              現存奇觀樣貌
            </h2>
            {realWonderPhoto ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-gold bg-parchment-panel">
                <Lightbox
                  alt={`${wonder?.worldWonder ?? civ.nameZh} 現存樣貌`}
                  triggerClassName="relative block h-full w-full"
                  full={
                    <Image
                      src={realWonderPhoto}
                      alt={`${wonder?.worldWonder ?? civ.nameZh} 現存樣貌`}
                      fill
                      className="object-contain"
                      sizes="100vw"
                    />
                  }
                  fullMaxWidthClassName="max-w-2xl"
                >
                  <FadeImage
                    src={realWonderPhoto}
                    alt={`${wonder?.worldWonder ?? civ.nameZh} 現存樣貌`}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 256px, 45vw"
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
    <div className="grid grid-cols-1 2xl:min-h-0 2xl:flex-1 2xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]">
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full">
        <h2 className="shrink-0 text-center font-serif-tc text-[26px] font-bold text-brown">
          城堡
          {civ.castlePrototypeName && (
            <span className="ml-1.5 text-base font-bold text-gold-dark">
              （{civ.castlePrototypeName}）
            </span>
          )}
        </h2>
        <div className="min-h-0 flex-1">
          <DetailImageBox
            src={castleImage}
            alt={`${civ.nameZh} ${civ.nameEn} 城堡`}
            icon="🏰"
            stretch
          />
        </div>

        {/* 遊戲預覽圖／原型建築樣貌：固定在大圖下方，版面比照奇觀歷史頁的地圖／現存奇觀樣貌那組 */}
        <div className="mx-auto grid w-full max-w-sm shrink-0 grid-cols-2 gap-3 sm:max-w-md">
          <CastlePreviewCard castleImage={castleImage} castleAlt={`${civ.nameZh} ${civ.nameEn} 城堡`} />
          <CastlePrototypeCard
            prototypePhoto={castlePrototypePhoto}
            prototypeAlt={`${civ.nameZh} 城堡原型建築`}
          />
        </div>
      </div>

      <div className="relative flex min-w-0 flex-col border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
        <InfoSheet>
          <DescQuoteSection text={civ.desc} />

          {civ.historicalBasis && civ.historicalBasisNote && (
            <HistoricalBasisSection entries={civ.historicalBasis} note={civ.historicalBasisNote} />
          )}

          {civ.castleReference && (
            <TriviaSection
              label="原型建築"
              text={civ.castleReference}
              thumbSrc={castlePrototypePhoto}
              thumbAlt={`${civ.nameZh} 城堡原型建築`}
            />
          )}

          {civ.watermarkTrivia && (
            <WatermarkSection
              label="浮水印圖示"
              text={civ.watermarkTrivia}
              thumbSrc={watermarkSrc}
              thumbAlt={`${civ.nameZh} 浮水印圖示`}
            />
          )}
          {civ.iconTrivia && (
            <TriviaSection
              label="文明圖徽"
              text={civ.iconTrivia}
              thumbSrc={null}
              thumbAlt={`${civ.nameZh} 文明圖徽`}
            />
          )}

          <UniqueUnitSection
            uniqueUnit={civ.uniqueUnit}
            uniqueUnitDetails={civ.uniqueUnitDetails}
            iconSrc={uniqueUnitIconSrc}
          />
          <UniqueTechsSection uniqueTechs={civ.uniqueTechs} uniqueTechDetails={civ.uniqueTechDetails} />
          <CivBonusesSection civBonuses={civ.civBonuses} />
          <TeamBonusSection teamBonus={civ.teamBonus} />
        </InfoSheet>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment sm:p-6 md:p-6 bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
      <div className="relative mx-auto w-full md:w-[80%] 2xl:h-full 2xl:w-[80%]">
        {/* 桌機：鍵盤左右方向鍵切換上一個／下一個文明 */}
        <KeyboardCivNav
          prevHref={`/civs/${slugify(prevCiv.nameEn)}`}
          nextHref={`/civs/${slugify(nextCiv.nameEn)}`}
        />
        {/* 手機／平板：左右滑動切換上一個／下一個文明 */}
        <SwipeCivNav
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

          <DetailViewSwitch
            defaultView="info"
            headerLeft={
              <>
                {iconSrc ? (
                  <FadeImage
                    src={iconSrc}
                    alt={`${civ.nameZh} 文明圖徽`}
                    width={56}
                    height={56}
                    className="h-11 w-11 shrink-0 rounded-full border-2 border-gold-dark object-contain shadow-[0_0_0_3px_var(--parchment-header)] sm:h-14 sm:w-14"
                  />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-gold-dark text-4xl shadow-[0_0_0_3px_var(--parchment-header)] sm:h-14 sm:w-14 sm:text-5xl">
                    {civ.icon}
                  </span>
                )}
                {/* 名稱是主標題，文明類型降成名稱下方的小型輔助文字（不再是搶眼的圓角標籤），
                    兩者主次分明；圖徽加上描邊與外環當視覺錨點，同時放大可辨識／可點擊範圍 */}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h1 className="truncate font-serif-tc text-lg font-black text-brown sm:text-[26px]">
                    {civ.nameZh}
                    <span className="ml-1.5 text-sm font-medium text-brown-soft sm:text-base">
                      {civ.nameEn}
                    </span>
                  </h1>
                  <span className="truncate text-[10px] font-bold uppercase tracking-wide text-gold-dark sm:text-xs">
                    {civ.civType}
                  </span>
                </div>
              </>
            }
            headerToolbar={<DetailToolbar nameEn={civ.nameEn} />}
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
