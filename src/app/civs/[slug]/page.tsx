import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import {
  civs,
  getCivBySlug,
  resolveCivCastle,
  resolveCivCastlePrototypes,
  resolveCivIcon,
  resolveCivImage,
  resolveCivRealWonderPhoto,
  resolveCivWatermark,
  slugify,
  type UniqueEntry,
} from "@/lib/civs";
import {
  getWonderByCivNameZh,
  type PreservationStatus,
} from "@/lib/wonders";
import { applyWonderOverride } from "@/lib/wonderOverrides";
import { getWonderLocation } from "@/lib/wonderLocations";
import { getWonderArticle } from "@/lib/wonderArticle";
import { splitArticleSections } from "@/lib/articleSections";
import { fetchWikiArticle } from "@/lib/wikipedia";
import DetailImageBox from "@/components/DetailImageBox";
import PreloadAdjacentCastle from "@/components/PreloadAdjacentCastle";
import WonderCastleSwitch from "@/components/WonderCastleSwitch";
import CastleResearch from "@/components/CastleResearch";
import HistoryViewTabs from "@/components/HistoryViewTabs";
import Lightbox from "@/components/Lightbox";
import InfoPopover from "@/components/InfoPopover";
import ChroniclesBadge from "@/components/ChroniclesBadge";
import DetailViewSwitch, {
  DetailViewProvider,
} from "@/components/DetailViewSwitch";
import WonderMap from "@/components/WonderMap";
import FadeImage from "@/components/FadeImage";
import PreservationBadge from "@/components/PreservationBadge";
import ScrollFadeBox from "@/components/ScrollFadeBox";
import ArticleAccordion from "@/components/ArticleAccordion";
import NavLink from "@/components/NavLink";
import DetailVisitedToggle from "@/components/DetailVisitedToggle";
import DetailHomeLink from "@/components/DetailHomeLink";
import DetailBottomBar from "@/components/DetailBottomBar";
import KeyboardCivNav from "@/components/KeyboardCivNav";
import SwipeCivNav from "@/components/SwipeCivNav";
import {
  articleMarkdownComponents,
  createArticleMarkdownComponents,
  slugifyHeading,
} from "@/components/articleMarkdownComponents";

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
  if (!civ) {
    return { title: "找不到文明" };
  }
  return {
    title: `${civ.nameZh} ${civ.nameEn}`,
    description: civ.desc,
  };
}

// 遊戲資訊頁右欄整合成一張卡片，內部用虛線分隔小節（而不是每段各自一張獨立卡片），
// 讀起來像一份完整的文明介紹；外層再包 ScrollFadeBox 讓桌機固定高度版面下也能捲動看到全部內容
function InfoSheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-col 2xl:h-full">
      <ScrollFadeBox className="2xl:h-full">
        <div
          className="flex flex-col font-serif-tc
            [&>section]:mb-3.5 [&>section]:border-b [&>section]:border-dashed [&>section]:border-border-gold [&>section]:pb-3.5
            [&>section:last-child]:mb-0 [&>section:last-child]:border-b-0 [&>section:last-child]:pb-0"
        >
          {children}
        </div>
      </ScrollFadeBox>
    </div>
  );
}

function InfoSection({
  heading,
  children,
}: {
  heading?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      {heading && (
        <p className="mb-2 flex items-center gap-1.5 font-sans-tc text-base font-black text-brown">
          <span
            aria-hidden
            className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
          />
          {heading}
        </p>
      )}
      {children}
    </section>
  );
}

// 標題維持 InfoSection 的標準樣式（獨立一行，跟文明原型、獨特單位同一套語彙），
// 圖片跟文字併成下面兩欄，兩個展示框統一 140×140。紋章來源圖原本是 450×280 的畫布，
// 四周留了大片透明空白，框加大留白也跟著放大、圖案還是小；改用
// scripts/normalize-emblems.mjs 先把每張圖裁到實際圖案邊界，再貼回統一留白比例（86%
// 內容、跟圖徽同一套）的正方形畫布，圖案本身才會跟圖徽一樣填得滿、看起來一樣大。
// 兩張圖都可以點擊放大成燈箱檢視（跟奇觀／城堡大圖共用同一套 Lightbox）。
// 手機欄位窄，圖片跟文字改堆疊置中。
function WatermarkSection({
  label,
  text,
  thumbSrc,
  thumbAlt,
  thumbFramed = true,
}: {
  label: string;
  text: string;
  thumbSrc: string | null;
  thumbAlt: string;
  /** 圖徽本身已經是完整、去背的圖案，不需要再加一層底色／邊框的展示框；
   * 紋章原圖常帶大片留白，才需要框線把它跟旁邊的說明文字劃開 */
  thumbFramed?: boolean;
}) {
  return (
    <InfoSection heading={label}>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-5">
        {thumbSrc && (
          <Lightbox
            alt={thumbAlt}
            triggerClassName={`relative block h-[140px] w-[140px] shrink-0 overflow-hidden rounded-xl ${
              thumbFramed ? "border border-border-gold bg-parchment-panel" : ""
            }`}
            full={
              <div className="flex h-full w-full items-center justify-center">
                <div
                  className={`relative aspect-square w-full max-w-[22rem] overflow-hidden rounded-2xl p-10 ${
                    thumbFramed
                      ? "border border-border-gold bg-parchment-panel"
                      : ""
                  }`}
                >
                  <Image
                    src={thumbSrc}
                    alt={thumbAlt}
                    fill
                    className="object-contain"
                    sizes="90vw"
                  />
                </div>
              </div>
            }
          >
            <Image
              src={thumbSrc}
              alt={thumbAlt}
              fill
              className="object-contain p-4"
              sizes="420px"
            />
          </Lightbox>
        )}
        <p className="text-justify text-base leading-relaxed text-brown-soft">
          {text}
        </p>
      </div>
    </InfoSection>
  );
}

// 文明對應的真實歷史帝國／王朝：每個政權自己一組「黑點＋名稱＋年代」，下面直接接
// 這個政權專屬的說明，文字對齊名稱起點（不是對齊黑點）。多筆時（如孟加拉橫跨四個
// 朝代）讀到名字馬上就接得到對應說明，不用先看完整份清單再回頭比對一整段共用文字
// 裡哪句話在講哪個政權；單一政權的文明看起來跟以前差不多，只是說明退到下一行。
function HistoricalBasisSection({
  entries,
}: {
  entries: { nameZh: string; nameEn: string; period: string; note: string }[];
}) {
  return (
    <InfoSection heading="文明原型">
      <div className="flex flex-col gap-3">
        {entries.map((entry) => (
          <div key={entry.nameZh}>
            <p className="flex flex-wrap items-baseline gap-2 text-sm">
              <span aria-hidden className="text-[6px] text-gold-dark">
                ●
              </span>
              <span className="font-sans-tc font-black text-brown">
                {entry.nameZh}
              </span>
              <span className="font-mono text-xs text-gold-dark">
                {entry.nameEn}
              </span>
              <span className="text-xs text-brown-soft">· {entry.period}</span>
            </p>
            <p className="pl-[14px] text-base leading-relaxed text-brown-soft">
              {entry.note}
            </p>
          </div>
        ))}
      </div>
    </InfoSection>
  );
}

function DescQuoteSection({ text }: { text: string }) {
  return (
    <section>
      <div className="relative mb-1 px-8 py-7">
        <span
          aria-hidden
          className="absolute left-1 top-1 font-sans-tc text-4xl font-black leading-none text-gold-light"
        >
          “
        </span>
        <p className="text-base italic leading-relaxed text-brown">{text}</p>
        <span
          aria-hidden
          className="absolute bottom-1 right-1 font-sans-tc text-4xl font-black leading-none text-gold-light"
        >
          ”
        </span>
      </div>
      <p className="text-right text-xs font-bold text-brown-soft">— 文明簡介</p>
    </section>
  );
}

// 「中文名 English Name」格式的名稱拆成中英兩段，DetailEntryRow 的項目清單用
function splitName(name: string): { zh: string; en: string } {
  const [zh, ...rest] = name.split(" ");
  return { zh, en: rest.join(" ") };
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

function UniqueEntryRow({
  icon,
  entry,
}: {
  icon?: React.ReactNode;
  entry: UniqueEntry;
}) {
  return (
    <li className="flex items-center gap-2">
      {icon ? (
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center text-2xl"
        >
          {icon}
        </span>
      ) : (
        <span
          aria-hidden
          className="flex h-6 w-6 shrink-0 items-center justify-center text-[6px] text-gold-dark"
        >
          ●
        </span>
      )}
      {/* 名稱本身就是開關（點狀底線標示可點），點擊範圍比原本一顆 18px 小圓大得多，
          所有尺寸統一用同一套互動，不分桌機／手機。沒有考據資料的名稱維持純粗體、
          不加底線，一眼就能分辨兩種名稱。 */}
      <p className="min-w-0 flex-1 text-base leading-relaxed text-brown-soft">
        {entry.note ? (
          <InfoPopover
            label={`${entry.name}的歷史考據`}
            title={entry.name}
            triggerClassName="font-bold text-brown underline decoration-dotted decoration-gold-dark underline-offset-[3px] active:opacity-70"
            trigger={
              <>
                {entry.name}
                {entry.nameEn && (
                  <span className="text-brown-soft">（{entry.nameEn}）</span>
                )}
              </>
            }
          >
            {entry.note}
          </InfoPopover>
        ) : (
          <span className="font-bold text-brown">
            {entry.name}
            {entry.nameEn && (
              <span className="text-brown-soft">（{entry.nameEn}）</span>
            )}
          </span>
        )}
        ：{entry.effect}
      </p>
    </li>
  );
}

function UniqueUnitSection({
  uniqueUnit,
  uniqueUnitDetails,
}: {
  uniqueUnit: string;
  uniqueUnitDetails?: UniqueEntry[];
}) {
  return (
    <InfoSection heading="獨特單位">
      {uniqueUnitDetails ? (
        <ul className="flex flex-col gap-2">
          {uniqueUnitDetails.map((unit, i) => (
            <UniqueEntryRow key={i} entry={unit} />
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
                  src={
                    i % 2 === 0
                      ? "/images/UniqueTechCastle-DE.webp"
                      : "/images/UniqueTechImperialDE.webp"
                  }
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
          <li
            key={i}
            className="flex items-baseline gap-2 text-base leading-relaxed text-brown-soft"
          >
            <span aria-hidden className="text-[6px] text-gold-dark">
              ●
            </span>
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
      <p className="text-base leading-relaxed text-brown-soft">
        {renderHighlighted(teamBonus)}
      </p>
    </InfoSection>
  );
}

// 資訊卡收尾花飾：純裝飾，不是 <section>，放在 InfoSheet 最後一個 <section> 後面，
// 讓團隊加成（原本因為 last-child 選到器被拿掉下邊框）重新變回有分隔線的一般小節，
// 讀者看到這個菱形花飾才是「資料到這裡結束了」的訊號，不用再靠邊框消失來暗示。
function InfoEndCap() {
  return (
    <div aria-hidden className="flex items-center justify-center gap-3 pt-1">
      <span className="h-px w-full max-w-[100px] bg-gradient-to-l from-border-gold to-transparent" />
      <span className="h-2 w-2 shrink-0 rotate-45 border-[1.5px] border-gold" />
      <span className="h-px w-full max-w-[100px] bg-gradient-to-r from-border-gold to-transparent" />
    </div>
  );
}

// ============================================================================
// 奇觀歷史（historyContent）平板／桌機版型的共用小元件。手機版（<lg）維持原本寫法
// 不變，這幾個元件只在 lg 以上的兩個版型區塊裡使用——平板橫向三卡一列、桌機直向
// 側欄一欄，內容跟語意共用同一份元件，只有外層排列方式不同。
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
// 下方只留簡短地名當輔助說明，不用再靠 hover 或另外找資料才知道點的是哪裡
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
// 「完整」互相矛盾（照片有沒有補齊是站務進度，跟古蹟本身完不完整是兩件事）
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

// 正文最上方：標題＋一段摘要（取自文章第一節的第一段）＋事實列，讀者第一屏就能拼出
// 「這是什麼、在哪裡、什麼時候蓋的、現在狀況如何」，不用往下讀完整篇才知道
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
// articleMarkdownComponents 的 h2 id 用同一個 slugifyHeading 換算，兩邊保證對得起來。
// 桌機版用在 ScrollFadeBox 內部捲動框裡，自己就是捲動基準，貼齊 top-0 即可；平板版
// 沒有內部捲動框、貼的是整頁捲動，上面還有一條 sticky 的頁面標題列，要往下讓一段距離
// 才不會疊在一起，呼叫端用 topClassName 指定。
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

// 正文摘要用文章第一節（依範本慣例是「概覽」）的第一段當導言，跟下面完整正文的第一段
// 會有些微重複，但跟一般文章「導言＋正文」的寫法一樣，讀者一眼就能抓到重點
function getLeadParagraph(sectionBody: string): string | null {
  const firstBlock = sectionBody.split(/\n\s*\n/)[0]?.trim();
  return firstBlock || null;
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
  const civNames = civs.map((c) => c.nameEn);

  const castlePrototypeNames = civ.castlePrototypeNames ?? [];
  const realBuildingDescriptors = civ.castleRealBuildings ?? [];

  const [
    heroImage,
    castleImage,
    iconSrc,
    watermarkSrc,
    castlePrototypePhotos,
    realWonderPhoto,
    prevCastleImage,
    nextCastleImage,
    realBuildingArticles,
  ] = await Promise.all([
    resolveCivImage(civ.nameEn),
    resolveCivCastle(civ.nameEn),
    resolveCivIcon(civ.nameEn),
    resolveCivWatermark(civ.nameEn),
    resolveCivCastlePrototypes(civ.nameEn, castlePrototypeNames.length),
    resolveCivRealWonderPhoto(civ.nameEn),
    // 資訊頁預設顯示城堡圖，換文明時最容易感覺到「圖片閃一下」就是這張——
    // 提前把上一個／下一個文明的城堡圖也預先載入，見 PreloadAdjacentCastle
    resolveCivCastle(prevCiv.nameEn),
    resolveCivCastle(nextCiv.nameEn),
    Promise.all(
      realBuildingDescriptors.map((b) =>
        fetchWikiArticle(b.wikiTitle, b.wikiLang),
      ),
    ),
  ]);

  // 逐筆抓，個別抓不到（維基條目改名、網路問題……）就跳過那一筆，不會因為其中一筆失敗
  // 就讓整組原型建築都不顯示——例如蒙古三筆裡只有一筆暫時抓不到，另外兩筆照常顯示
  const realBuildings = realBuildingDescriptors
    .map((descriptor, i) => {
      const article = realBuildingArticles[i];
      if (!article) return null;
      return {
        nameZh: descriptor.nameZh,
        nameEn: descriptor.nameEn,
        note: article.paragraphs,
        photoSrc: article.photoSrc ?? undefined,
      };
    })
    .filter((b) => b !== null);

  const castlePrototypes = castlePrototypeNames.map((name, i) => ({
    name,
    src: castlePrototypePhotos[i] ?? null,
  }));
  // 標題括號要維持固定長度，多筆時只報數量，完整名單交給下方「原型建築」區塊
  const castlePrototypeLabel =
    castlePrototypeNames.length > 1
      ? `${castlePrototypeNames.length} 處建築`
      : (castlePrototypeNames[0] ?? null);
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

  // 編年史文明的這座建築在遊戲中叫「堡壘」（Fort）而非「城堡」（Castle），切換鈕、
  // 標題、考究頁標籤都要跟著換。奇觀歷史的分頁列要用到，所以搬到 historyContent 前面。
  const castleWord = civ.isChronicles ? "堡壘" : "城堡";
  const castleWordEn = civ.isChronicles ? "Fort" : "Castle";

  // 平板／桌機版正文最上方的摘要，跟章節導覽要用到的標題清單——手機版沒有這兩樣東西，
  // 只有 lg+ 的兩個版型區塊會用到
  const wonderName = wonder?.worldWonder ?? civ.nameZh;
  const wonderLeadParagraph = articleSections?.sections[0]
    ? getLeadParagraph(articleSections.sections[0].body)
    : null;
  const wonderSectionHeadings =
    articleSections?.sections.map((s) => s.heading) ?? [];

  const historyContent = (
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
        <HistoryViewTabs buildingWord={castleWord} />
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

      {/* ============ 桌機（2xl+）：側欄固定窄欄＋正文並排，正文內部捲動（無底部淡出） ============ */}
      <div className="hidden 2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col 2xl:bg-parchment-panel 2xl:p-6">
        <div className="2xl:grid 2xl:min-h-0 2xl:flex-1 2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)] 2xl:items-start 2xl:gap-4">
          <div className="2xl:flex 2xl:flex-col 2xl:gap-4">
            <HistoryViewTabs buildingWord={castleWord} />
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

          <div className="relative flex min-h-0 flex-col self-stretch rounded-xl border border-border-gold bg-white shadow-sm 2xl:h-full 2xl:py-10 2xl:pl-10 2xl:pr-0">
            <ScrollFadeBox className="2xl:h-full 2xl:pr-10" hideFade>
              <WonderArticleHeader
                wonderName={wonderName}
                leadParagraph={wonderLeadParagraph}
                location={location}
                period={wonder?.constructionPeriod ?? ""}
                preservationStatus={wonder?.preservationStatus}
              />
              {articleSections ? (
                <>
                  <WonderSectionNav headings={wonderSectionHeadings} />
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
            </ScrollFadeBox>
          </div>
        </div>
      </div>
    </>
  );

  const castleContent = (
    <CastleResearch
      civZh={civ.nameZh}
      civEn={civ.nameEn}
      modelSrc={castleImage}
      prototypes={castlePrototypes}
      reference={civ.castleReference ?? null}
      source={civ.castleSource ?? null}
      realBuildings={realBuildings}
      buildingWord={castleWord}
      buildingWordEn={castleWordEn}
      hasWonderHistory={!!wonder?.worldWonder}
    />
  );

  const infoContent = (
    <div className="grid grid-cols-1 2xl:min-h-0 2xl:flex-1 2xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]">
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:h-full">
        <WonderCastleSwitch
          wonderSrc={heroImage}
          wonderAlt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
          wonderLabel={wonder?.worldWonder ?? null}
          wonderNames={wonder ? [{ zh: wonder.worldWonder }] : []}
          castleSrc={castleImage}
          castleAlt={`${civ.nameZh} ${civ.nameEn} ${castleWord}`}
          castleLabel={castlePrototypeLabel}
          castleNames={castlePrototypeNames.map(splitName)}
          castleWord={castleWord}
          icon="🏰"
        />
      </div>

      <div className="relative flex min-w-0 flex-col border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:border-l 2xl:border-t-0">
        <InfoSheet>
          <DescQuoteSection text={civ.desc} />

          {civ.historicalBasis && civ.historicalBasis.length > 0 && (
            <HistoricalBasisSection entries={civ.historicalBasis} />
          )}

          {civ.watermarkTrivia && (
            <WatermarkSection
              label="文明紋章"
              text={civ.watermarkTrivia}
              thumbSrc={watermarkSrc}
              thumbAlt={`${civ.nameZh} 文明紋章`}
            />
          )}
          {civ.iconTrivia && (
            <WatermarkSection
              label="文明圖徽"
              text={civ.iconTrivia}
              thumbSrc={iconSrc}
              thumbAlt={`${civ.nameZh} 文明圖徽`}
              thumbFramed={false}
            />
          )}

          <UniqueUnitSection
            uniqueUnit={civ.uniqueUnit}
            uniqueUnitDetails={civ.uniqueUnitDetails}
          />
          <UniqueTechsSection
            uniqueTechs={civ.uniqueTechs}
            uniqueTechDetails={civ.uniqueTechDetails}
          />
          <CivBonusesSection civBonuses={civ.civBonuses} />
          <TeamBonusSection teamBonus={civ.teamBonus} />
          {/* 跟團行程（TourInfoPlaceholder）暫時隱藏：功能還沒上線，先不在頁面上露出。
              要恢復時把 <TourInfoPlaceholder /> 放回這裡即可，元件本身保留未刪。 */}
          <InfoEndCap />
        </InfoSheet>
      </div>
    </div>
  );

  return (
    <DetailViewProvider defaultView="info">
      <div className="min-h-screen bg-parchment bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat 2xl:h-screen 2xl:overflow-hidden">
        <div className="relative mx-auto w-full md:w-[80%] 2xl:h-full 2xl:w-[80%]">
            {/* 換文明時最容易「閃」的就是資訊頁預設顯示的城堡圖——提前把上一個／下一個文明的
            城堡圖塞進瀏覽器快取，真的切過去時圖片多半已經在本機，不用重新跟伺服器要 */}
            <PreloadAdjacentCastle
              prevSrc={prevCastleImage}
              nextSrc={nextCastleImage}
            />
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
            {/* 上/下一個文明：卡片外側翻頁箭頭。只在桌機（md+，滑鼠操作、沒有滑動手勢）顯示，
            是實際導覽入口；手機／平板改用左右滑動（SwipeCivNav）切換，兩者功能重複，
            箭頭不用再當「這裡可以滑動」的提示，直接隱藏 */}
            <NavLink
              direction="prev"
              href={`/civs/${slugify(prevCiv.nameEn)}`}
              replace
              aria-label="上一個文明"
              title={`上一個文明：${prevCiv.nameZh}`}
              className="hidden md:absolute md:left-[-20px] md:top-1/2 md:z-10 md:flex md:h-[46px] md:w-[46px] md:-translate-y-1/2 md:items-center md:justify-center md:rounded-full md:border-[1.5px] md:border-border-gold md:bg-parchment-panel md:text-gold-dark md:opacity-100 md:shadow-[0_4px_10px_rgba(74,53,32,0.14)] md:transition-all md:hover:scale-[1.06] md:hover:border-gold-dark md:hover:bg-gold-dark md:hover:text-white md:hover:shadow-[0_6px_14px_rgba(74,53,32,0.3)]"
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
              className="hidden md:absolute md:right-[-20px] md:top-1/2 md:z-10 md:flex md:h-[46px] md:w-[46px] md:-translate-y-1/2 md:items-center md:justify-center md:rounded-full md:border-[1.5px] md:border-border-gold md:bg-parchment-panel md:text-gold-dark md:opacity-100 md:shadow-[0_4px_10px_rgba(74,53,32,0.14)] md:transition-all md:hover:scale-[1.06] md:hover:border-gold-dark md:hover:bg-gold-dark md:hover:text-white md:hover:shadow-[0_6px_14px_rgba(74,53,32,0.3)]"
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
            {/* 卡片外框（邊框／白底／陰影）從 PageTransition 移到這裡：PageTransition 內部的
            overflow-hidden 只用來裁切內容區的進場滑動動畫，不能再包住標題列，否則標題列
            的 sticky 定位會失效（sticky 的捲動基準是最近一個有 overflow 設定的祖先元素） */}
            <div className="relative flex flex-col border border-border-gold bg-white shadow-sm xl:h-full">
              <DetailViewSwitch
                headerLeft={
                  // 圖徽圖片已經移到右欄「文明圖徽」小節顯示，標題列不再重複放一次
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <h1 className="truncate font-sans-tc text-lg font-black text-brown sm:text-[26px]">
                        {civ.nameZh}
                        <span className="ml-1.5 text-sm font-medium text-brown-soft sm:text-base">
                          {civ.nameEn}
                        </span>
                      </h1>
                      {civ.isChronicles && <ChroniclesBadge />}
                    </div>
                    <span className="truncate text-[10px] font-bold uppercase tracking-wide text-gold-dark sm:text-xs">
                      {civ.civType}
                    </span>
                  </div>
                }
                headerBack={<DetailHomeLink />}
                headerToolbar={<DetailVisitedToggle nameEn={civ.nameEn} />}
                historyContent={historyContent}
                infoContent={infoContent}
                castleContent={castleContent}
              />
            </div>

            {/* 手機版底部留白：避開下方固定翻頁列的高度，避免遮住最後內容 */}
            <div className="h-[76px] shrink-0 md:hidden" aria-hidden />

            {/* 手機版底部固定列：貼在螢幕底部，不管捲到哪一段都能操作。原本左右兩格的
            「上一個／下一個文明」已經跟內容區的左右滑動重複，拿掉後改用畫面邊緣的箭頭
            （見上方 NavLink）當提示，5 個功能圖示平分寬度。刻意放在卡片外層，
            避免受內容區的進場位移動畫影響 fixed 定位 */}
            <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border-gold bg-parchment-header shadow-[0_-4px_14px_rgba(74,53,32,0.15)] md:hidden">
              <DetailBottomBar nameEn={civ.nameEn} civNames={civNames} />
            </div>
          </div>
      </div>
    </DetailViewProvider>
  );
}
