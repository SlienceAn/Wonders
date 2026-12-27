import { notFound } from "next/navigation";
import Image from "next/image";
import {
  getCivBySlug,
  resolveCivCastle,
  resolveCivIcon,
  resolveCivImage,
  resolveCivWatermark,
  type UniqueEntry,
} from "@/lib/civs";
import { getWonderByCivNameZh } from "@/lib/wonders";
import { applyWonderOverride } from "@/lib/wonderOverrides";
import WonderCastleSwitch from "@/components/WonderCastleSwitch";
import InfoPopover from "@/components/InfoPopover";
import Lightbox from "@/components/Lightbox";
import ScrollFadeBox from "@/components/ScrollFadeBox";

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
// 讀起來像一份完整的文明介紹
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

// 標題維持 InfoSection 的標準樣式，圖片跟文字併成下面兩欄，兩個展示框統一 140×140。
// 兩張圖都可以點擊放大成燈箱檢視。手機欄位窄，圖片跟文字改堆疊置中。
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
// 這個政權專屬的說明，文字對齊名稱起點（不是對齊黑點）。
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
// 讓團隊加成（原本因為 last-child 選到器被拿掉下邊框）重新變回有分隔線的一般小節
function InfoEndCap() {
  return (
    <div aria-hidden className="flex items-center justify-center gap-3 pt-1">
      <span className="h-px w-full max-w-[100px] bg-gradient-to-l from-border-gold to-transparent" />
      <span className="h-2 w-2 shrink-0 rotate-45 border-[1.5px] border-gold" />
      <span className="h-px w-full max-w-[100px] bg-gradient-to-r from-border-gold to-transparent" />
    </div>
  );
}

export default async function CivInfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const civ = getCivBySlug(slug);

  if (!civ) {
    notFound();
  }

  const castlePrototypeNames = civ.castlePrototypeNames ?? [];

  const [heroImage, castleImage, iconSrc, watermarkSrc] = await Promise.all([
    resolveCivImage(civ.nameEn),
    resolveCivCastle(civ.nameEn),
    resolveCivIcon(civ.nameEn),
    resolveCivWatermark(civ.nameEn),
  ]);

  const wonder = applyWonderOverride(
    civ.nameEn,
    getWonderByCivNameZh(civ.nameZh),
  );

  // 編年史文明的這座建築在遊戲中叫「堡壘」（Fort）而非「城堡」（Castle）
  const castleWord = civ.isChronicles ? "堡壘" : "城堡";
  const castlePrototypeLabel =
    castlePrototypeNames.length > 1
      ? `${castlePrototypeNames.length} 處建築`
      : (castlePrototypeNames[0] ?? null);

  return (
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
          castleHref={`/civs/${slug}/castle`}
          historyHref={`/civs/${slug}/history`}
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
}
