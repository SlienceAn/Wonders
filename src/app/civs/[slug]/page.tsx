import { notFound } from "next/navigation";
import Image from "next/image";
import {
  civs,
  getCivBySlug,
  resolveCivCastle,
  resolveCivIcon,
  resolveCivImage,
  resolveCivWatermark,
  slugify,
  type Civ,
  type UniqueEntry,
} from "@/lib/civs";
import { getCivWonder } from "@/lib/wonderOverrides";
import { getFilterRegion } from "@/lib/civMeta";
import type { WorldWonder } from "@/lib/wonders";
import WonderCastleSwitch from "@/components/WonderCastleSwitch";
import Lightbox from "@/components/Lightbox";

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

// 小節標題：編號＋標題＋向右延伸的分隔線，呼應設計圖的「01／02／03」編號章節
function SectionHeading({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="font-mono text-sm font-black text-gold-dark">{index}</span>
      <h2 className="font-sans-tc text-lg font-black text-brown">{title}</h2>
      <span aria-hidden className="h-px flex-1 bg-border-gold" />
    </div>
  );
}

function QuickFactRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-dashed border-border-gold pb-3 last:border-b-0 last:pb-0">
      <p className="mb-1 font-sans-tc text-xs font-black text-gold-dark">{label}</p>
      {children}
    </div>
  );
}

// 遊戲資訊頁右欄「文明速覽」：濃縮版摘要卡，完整內文已經搬到下面 01/02/03 的滿版小節，
// 這裡只負責讓讀者掃一眼就抓到文明的歷史原型、奇觀與城堡對應、一句話定位。
function QuickFactsCard({
  civ,
  wonder,
  castlePrototypeLabel,
}: {
  civ: Civ;
  wonder: WorldWonder | undefined;
  castlePrototypeLabel: string | null;
}) {
  const wonderLocation = wonder
    ? [wonder.modernCity, wonder.modernCountry].filter(Boolean).join("，")
    : null;

  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-border-gold bg-parchment-panel p-5">
      <p className="font-sans-tc text-lg font-black text-brown">文明速覽</p>

      {civ.historicalBasis && civ.historicalBasis.length > 0 && (
        <QuickFactRow label="文明原型">
          <div className="flex flex-col gap-2">
            {civ.historicalBasis.map((entry) => (
              <div key={entry.nameZh}>
                <p className="flex flex-wrap items-baseline gap-1.5 text-sm">
                  <span className="font-bold text-brown">{entry.nameZh}</span>
                  <span className="font-mono text-xs text-gold-dark">{entry.nameEn}</span>
                  <span className="text-xs text-brown-soft">· {entry.period}</span>
                </p>
                <p className="text-sm leading-relaxed text-brown-soft">{entry.note}</p>
              </div>
            ))}
          </div>
        </QuickFactRow>
      )}

      {civ.teamBonus && (
        <QuickFactRow label="團隊加成">
          <p className="text-sm leading-relaxed text-brown-soft">{civ.teamBonus}</p>
        </QuickFactRow>
      )}

      {wonder && (
        <QuickFactRow label="奇觀">
          <p className="text-sm font-bold text-brown">{wonder.worldWonder}</p>
          {(wonderLocation || wonder.constructionPeriod) && (
            <p className="text-xs text-brown-soft">
              {[wonderLocation, wonder.constructionPeriod].filter(Boolean).join(" · ")}
            </p>
          )}
        </QuickFactRow>
      )}

      {castlePrototypeLabel && (
        <QuickFactRow label="城堡原型">
          <p className="text-sm font-bold text-brown">{castlePrototypeLabel}</p>
        </QuickFactRow>
      )}

      <QuickFactRow label="一句話">
        <p className="text-sm leading-relaxed text-brown-soft">{civ.desc}</p>
      </QuickFactRow>
    </div>
  );
}

// civBonuses／teamBonus 文字裡的數值（+18%、+100 黃金這類）自動反白成金色粗體，
// 不用額外的 **粗體** 標記語法——資料裡從來沒人這樣標過，這段邏輯才是真正會生效的
function highlightNumbers(text: string) {
  return text.split(/([+\-]?\d+(?:\.\d+)?%?)/g).map((chunk, i) =>
    /^[+-]?\d+(?:\.\d+)?%?$/.test(chunk) ? (
      <strong key={i} className="font-black text-gold-dark">
        {chunk}
      </strong>
    ) : (
      <span key={i}>{chunk}</span>
    ),
  );
}

function CivBonusCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-border-gold bg-parchment-panel p-4">
      <p className="text-sm leading-relaxed text-brown-soft">{highlightNumbers(text)}</p>
    </div>
  );
}

function UniqueUnitCards({
  uniqueUnit,
  uniqueUnitDetails,
}: {
  uniqueUnit: string;
  uniqueUnitDetails?: UniqueEntry[];
}) {
  if (!uniqueUnitDetails || uniqueUnitDetails.length === 0) {
    return (
      <div className="rounded-xl border border-border-gold bg-parchment-panel p-5">
        <p className="mb-2 inline-block rounded-full bg-gold-light px-2.5 py-0.5 text-xs font-bold text-brown">
          獨特單位
        </p>
        <p className="text-sm text-brown-soft">{uniqueUnit}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {uniqueUnitDetails.map((unit, i) => (
        <div key={i} className="rounded-xl border border-border-gold bg-parchment-panel p-5">
          <div
            aria-hidden
            className="mb-3 flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border-gold bg-white/50 text-center text-[11px] leading-tight text-brown-soft/70"
          >
            單位圖示
            <br />
            待補
          </div>
          <p className="mb-2 inline-block rounded-full bg-gold-light px-2.5 py-0.5 text-xs font-bold text-brown">
            獨特單位・{unit.effect}
          </p>
          <p className="mb-1 font-sans-tc text-base font-black text-brown">
            {unit.name}
            {unit.nameEn && (
              <span className="ml-1.5 font-normal text-brown-soft">{unit.nameEn}</span>
            )}
          </p>
          {unit.note && (
            <p className="text-sm leading-relaxed text-brown-soft">{unit.note}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function UniqueTechsCard({
  uniqueTechs,
  uniqueTechDetails,
}: {
  uniqueTechs?: string;
  uniqueTechDetails?: UniqueEntry[];
}) {
  if (!uniqueTechDetails || uniqueTechDetails.length === 0) {
    if (!uniqueTechs) return null;
    return (
      <div className="rounded-xl border border-border-gold bg-parchment-panel p-5">
        <p className="mb-2 inline-block rounded-full bg-gold-light px-2.5 py-0.5 text-xs font-bold text-brown">
          獨特科技
        </p>
        <p className="text-sm text-brown-soft">{uniqueTechs}</p>
      </div>
    );
  }
  return (
    <div
      className="flex flex-col gap-4 rounded-xl border border-border-gold bg-parchment-panel p-5
        [&>div]:border-b [&>div]:border-dashed [&>div]:border-border-gold [&>div]:pb-4
        [&>div:last-child]:border-b-0 [&>div:last-child]:pb-0"
    >
      {uniqueTechDetails.map((tech, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="font-sans-tc text-base font-black text-brown">
              {tech.name}
              {tech.nameEn && (
                <span className="ml-1.5 font-normal text-brown-soft">{tech.nameEn}</span>
              )}
            </p>
            <span className="shrink-0 rounded-full border border-border-gold px-2 py-0.5 text-xs font-bold text-brown-soft">
              {i % 2 === 0 ? "城堡時代" : "帝王時代"}
            </span>
          </div>
          <p className="mb-1 text-sm font-bold text-gold-dark">{tech.effect}</p>
          {tech.note && (
            <p className="text-sm leading-relaxed text-brown-soft">{tech.note}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function EmblemCard({
  title,
  text,
  thumbSrc,
  thumbAlt,
  thumbFramed = true,
}: {
  title: string;
  text: string;
  thumbSrc: string | null;
  thumbAlt: string;
  thumbFramed?: boolean;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border-gold bg-parchment-panel p-5">
      {thumbSrc && (
        <Lightbox
          alt={thumbAlt}
          triggerClassName={`relative block h-20 w-20 shrink-0 overflow-hidden rounded-lg ${
            thumbFramed ? "border border-border-gold bg-white" : ""
          }`}
          full={
            <div className="flex h-full w-full items-center justify-center">
              <div
                className={`relative aspect-square w-full max-w-[22rem] overflow-hidden rounded-2xl p-10 ${
                  thumbFramed ? "border border-border-gold bg-white" : ""
                }`}
              >
                <Image src={thumbSrc} alt={thumbAlt} fill className="object-contain" sizes="90vw" />
              </div>
            </div>
          }
        >
          <Image src={thumbSrc} alt={thumbAlt} fill className="object-contain p-2" sizes="160px" />
        </Lightbox>
      )}
      <div className="min-w-0 flex-1">
        <p className="mb-1 font-sans-tc text-base font-black text-brown">{title}</p>
        <p className="text-sm leading-relaxed text-brown-soft">{text}</p>
      </div>
    </div>
  );
}

// 「中文名 English Name」格式的名稱拆成中英兩段，WonderCastleSwitch 的入口卡項目清單用
function splitName(name: string): { zh: string; en: string } {
  const [zh, ...rest] = name.split(" ");
  return { zh, en: rest.join(" ") };
}

function CivNavCard({ direction, civ }: { direction: "prev" | "next"; civ: Civ }) {
  const region = getFilterRegion(civ.region) ?? civ.region;
  const isNext = direction === "next";
  return (
    <a
      href={`/civs/${slugify(civ.nameEn)}`}
      className={`flex items-center gap-3 rounded-xl border border-border-gold bg-parchment-panel p-4 transition-colors hover:border-gold-dark ${
        isNext ? "flex-row-reverse text-right" : ""
      }`}
    >
      <span
        aria-hidden
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-light text-xl"
      >
        {civ.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-brown-soft">
          {isNext ? `下一個文明 →・${region}` : `← 上一個文明・${region}`}
        </span>
        <span className="block truncate font-sans-tc text-base font-black text-brown">
          {civ.nameZh}
        </span>
      </span>
    </a>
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

  const wonder = getCivWonder(civ);

  // 編年史文明的這座建築在遊戲中叫「堡壘」（Fort）而非「城堡」（Castle）
  const castleWord = civ.isChronicles ? "堡壘" : "城堡";
  const castlePrototypeLabel =
    castlePrototypeNames.length > 1
      ? `${castlePrototypeNames.length} 處建築`
      : (castlePrototypeNames[0] ?? null);

  const currentIndex = civs.findIndex((c) => c.nameEn === civ.nameEn);
  const prevCiv = civs[(currentIndex - 1 + civs.length) % civs.length];
  const nextCiv = civs[(currentIndex + 1) % civs.length];

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-5 md:p-5">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]">
        <div className="flex min-w-0 flex-col gap-3">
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

        <div className="min-w-0">
          <QuickFactsCard civ={civ} wonder={wonder} castlePrototypeLabel={castlePrototypeLabel} />
        </div>
      </div>

      {civ.civBonuses && civ.civBonuses.length > 0 && (
        <section>
          <SectionHeading index="01" title="文明加成" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {civ.civBonuses.map((bonus, i) => (
              <CivBonusCard key={i} text={bonus} />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHeading index="02" title="獨特單位與科技" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <UniqueUnitCards uniqueUnit={civ.uniqueUnit} uniqueUnitDetails={civ.uniqueUnitDetails} />
          <UniqueTechsCard uniqueTechs={civ.uniqueTechs} uniqueTechDetails={civ.uniqueTechDetails} />
        </div>
      </section>

      {(civ.iconTrivia || civ.watermarkTrivia) && (
        <section>
          <SectionHeading index="03" title="圖徵與紋章考據" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {civ.iconTrivia && (
              <EmblemCard
                title="文明圖徽"
                text={civ.iconTrivia}
                thumbSrc={iconSrc}
                thumbAlt={`${civ.nameZh} 文明圖徽`}
                thumbFramed={false}
              />
            )}
            {civ.watermarkTrivia && (
              <EmblemCard
                title="文明紋章"
                text={civ.watermarkTrivia}
                thumbSrc={watermarkSrc}
                thumbAlt={`${civ.nameZh} 文明紋章`}
              />
            )}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-3 border-t border-dashed border-border-gold pt-5 sm:grid-cols-2">
        <CivNavCard direction="prev" civ={prevCiv} />
        <CivNavCard direction="next" civ={nextCiv} />
      </div>
    </div>
  );
}
