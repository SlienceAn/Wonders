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
import { getWonderByCivNameZh } from "@/lib/wonders";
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
        <p className="mb-2 flex items-center gap-1.5 font-serif-tc text-base font-black text-brown">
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
              <span className="font-serif-tc font-black text-brown">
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

  const historyContent = (
    // 2xl+：跟城堡考究同一套做法——鋪一層羊皮紙底、分頁列＋左右兩張獨立卡片。
    // 側欄（items-start）只依自己的內容高度收合，不強制跟正文卡片等高；正文卡片維持
    // 原本鎖死視窗高度＋內部捲動軸（ScrollFadeBox），不會把整個頁面撐高。
    // 2xl 以下維持原本的單欄堆疊（手機/平板沒有側欄空間），不受影響。
    <div className="2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col 2xl:bg-parchment-panel 2xl:p-6">
      {/* 分頁列＋側欄收進同一個左欄直向堆疊，這個左欄再跟正文卡片並排（items-start）——
          正文卡片的頂端因此直接對齊分頁列的頂端，不是對齊側欄的頂端（側欄比分頁列矮一截）。
          跟 CastleResearch.tsx 同一套修法 */}
      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)] 2xl:min-h-0 2xl:flex-1 2xl:items-start 2xl:gap-4">
        <div className="2xl:flex 2xl:flex-col 2xl:gap-4">
          <HistoryViewTabs buildingWord={castleWord} />
          <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-5 2xl:rounded-xl 2xl:border 2xl:border-border-gold 2xl:bg-white 2xl:p-6 2xl:shadow-sm">
          {wonder?.worldWonder && (
            <div className="shrink-0">
              {/* 手機／平板（<2xl）：維持原本置中大標題＋主圖的排法，不顯示小標籤 */}
              <h2 className="truncate text-center font-serif-tc text-[26px] font-bold text-brown 2xl:hidden">
                {wonder.worldWonder}
              </h2>
              {/* 桌機（2xl+）：側欄只當索引用，標籤置中；名稱不再重複顯示一次
                  ——下面圖片的標題已經直接寫奇觀名稱了 */}
              <p className="hidden text-center font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark 2xl:block">
                奇觀原型 · WONDER
              </p>
            </div>
          )}
          {/* 置中：圖框有高度上限，欄位比它高時剩餘空間平均分到上下，不會全部堆在圖片下方。
              桌機（2xl+）主圖換成下面加框線的版本，這裡只在手機／平板顯示 */}
          <div className="flex min-h-0 flex-1 items-center justify-center 2xl:hidden">
            <DetailImageBox
              src={heroImage}
              alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
              icon={civ.icon}
              stretch
            />
          </div>

          {/* 桌機（2xl+）：奇觀圖留在側欄，標題直接寫奇觀名稱，跟邊框比照下面的「地圖」
              「現存奇觀樣貌」同一套語彙（置中），三個區塊變成同一套視覺語言 */}
          <div className="hidden shrink-0 2xl:block">
            <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown">
              {wonder?.worldWonder}
            </h2>
            <div className="relative h-[150px] overflow-hidden rounded border border-border-gold bg-white">
              <DetailImageBox
                src={heroImage}
                alt={`${civ.nameZh} ${civ.nameEn} 奇觀`}
                icon={civ.icon}
                stretch
              />
            </div>
          </div>

          {/* 奇觀所在地／現存奇觀樣貌：手機/平板維持在大圖下方並排兩欄；
              桌機（2xl+）沒有大圖，改成單欄上下堆疊，跟城堡考究的側欄同一套語彙 */}
          <div className="mx-auto grid w-full max-w-sm shrink-0 grid-cols-2 gap-3 sm:max-w-md 2xl:max-w-none 2xl:grid-cols-1 2xl:gap-5">
            <div>
              {/* 桌機（2xl+）：跟城堡考究側欄同一套做法，純文字標題不加左側短豎條，置中。
                  手機／平板維持置中純文字 */}
              <h2 className="mb-2 hidden truncate text-center font-serif-tc text-sm font-bold text-brown 2xl:block">
                {location}
              </h2>
              <h2 className="mb-2 truncate text-center font-serif-tc text-sm font-bold text-brown sm:text-base 2xl:hidden">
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
              {/* 桌機（2xl+）：標題不加左側短豎條，置中，完整度徽章直接接在標題文字旁邊，
                  不再疊在照片左上角 */}
              <h2 className="mb-2 hidden items-center justify-center gap-1.5 font-serif-tc text-sm font-bold text-brown 2xl:flex">
                現存奇觀樣貌
                {wonder?.preservationStatus && (
                  <PreservationBadge
                    status={wonder.preservationStatus}
                    onParchment
                    inline
                  />
                )}
              </h2>
              <h2 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown sm:text-base 2xl:hidden">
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
                    <PreservationBadge
                      status={wonder.preservationStatus}
                      className="2xl:hidden"
                    />
                  )}
                </div>
              ) : (
                <>
                  {/* 手機／平板（<2xl）：維持原本的簡短佔位框 */}
                  <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded border border-dashed border-border-gold bg-parchment-panel px-3 text-center 2xl:hidden">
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
                  {/* 桌機（2xl+）：跟修道院文章頁「還沒整理」同一套做法，明講缺什麼，不是單純留白。
                      完整度徽章已經接在上面的標題旁邊，這裡不用再顯示一次 */}
                  <div className="relative hidden rounded-xl border border-dashed border-border-gold bg-parchment-panel px-4 py-3.5 2xl:block">
                    <p className="mb-1 font-serif-tc text-[13px] font-bold text-brown">
                      還沒整理
                    </p>
                    <p className="font-sans-tc text-[12.5px] leading-relaxed text-brown-soft">
                      這座奇觀的現存實景照片還在整理中，補齊之後會換成實景照。
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
          </div>
        </div>

        <div className="relative flex min-w-0 flex-col gap-3 border-t border-border-gold p-4 sm:p-5 md:p-5 2xl:h-full 2xl:min-h-0 2xl:self-stretch 2xl:rounded-xl 2xl:border 2xl:border-border-gold 2xl:bg-white 2xl:pl-10 2xl:pr-0 2xl:py-10 2xl:shadow-sm">
          <div className="flex flex-col 2xl:h-full">
            {/* 標題跟主圖都搬回左欄側欄了，2xl+ 這裡不重複顯示、直接從內文開始；
                沒有文章內容時交給下面的「文明特色」標題 */}
            {!wonderArticle && (
              <div className="mb-2 shrink-0">
                <p className="mb-1.5 hidden font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark 2xl:block">
                  奇觀歷史 · HISTORY
                </p>
                <h2 className="font-serif-tc text-lg font-bold text-brown">
                  文明特色
                </h2>
              </div>
            )}
            {articleSections ? (
              <>
                {/* 桌機（2xl+）：正文鎖死視窗高度，比一屏高就靠內部捲動軸捲動 */}
                <ScrollFadeBox className="hidden 2xl:block 2xl:h-full 2xl:pr-10">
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
                  <ArticleAccordion
                    intro={articleSections.intro}
                    sections={articleSections.sections}
                  />
                </div>
              </>
            ) : (
              <ScrollFadeBox className="h-[220px] sm:h-[260px] 2xl:h-full 2xl:pr-10">
                <p className="font-sans-tc text-[15px] leading-relaxed text-brown-soft xl:text-[17px]">
                  {civ.desc}
                </p>
              </ScrollFadeBox>
            )}
          </div>
        </div>
      </div>
    </div>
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
                      <h1 className="truncate font-serif-tc text-lg font-black text-brown sm:text-[26px]">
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
