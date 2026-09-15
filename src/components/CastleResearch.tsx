"use client";

import Image from "next/image";
import DetailImageBox from "@/components/DetailImageBox";
import Lightbox from "@/components/Lightbox";
import ScrollFadeBox from "@/components/ScrollFadeBox";
import { useDetailView } from "@/components/DetailViewSwitch";

export type CastlePrototype = { name: string; src: string | null };

function PhotoPlaceholderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 16l5-5 4 4 3-3 6 6" />
      <circle cx="16" cy="9" r="1.5" />
    </svg>
  );
}

function splitName(name: string): { zh: string; en: string } {
  const [zh, ...rest] = name.split(" ");
  return { zh, en: rest.join(" ") };
}

// 桌機（lg+）專用的固定側欄：跟奇觀歷史頁的側欄同一套版面（標籤＋模型圖＋清單），
// 寬度、分頁列寬度都對齊（280px），切換「OO考究／奇觀歷史」分頁時不會一大一小。
// 原型清單純文字條列、不放縮圖——這份清單只是索引，實際照片留給讀者點正文裡的
// 連結／圖列看原尺寸。高度只跟著自己的內容走（不設 max-height/overflow-y-auto），
// 內容比正文短就矮、比正文長也不會被裁切，捲動交給整個頁面，不用在側欄裡面再包
// 一層獨立捲動。手機／平板沒有側欄空間，維持原本的浮貼／圖列排法（見下面 gallery、
// PrototypeFigure 的 lg:hidden）。
function PrototypeSidebar({
  prototypes,
  modelSrc,
  civZh,
  civEn,
  title,
  buildingWord,
  buildingWordEn,
}: {
  prototypes: CastlePrototype[];
  modelSrc: string | null;
  civZh: string;
  civEn: string;
  title: string;
  buildingWord: string;
  buildingWordEn: string;
}) {
  return (
    <aside className="hidden shrink-0 lg:block lg:w-[280px] 2xl:h-full">
      {/* lg~xl：頁面本身會捲動，用 sticky 固定在視窗上緣。2xl+：外層改成固定高度、
          由文章欄自己內部捲動，這裡沒有頁面捲動可以 sticky，改成清單自己捲（內容通常
          很短，幾乎不會用到，純粹防止極端情況被裁掉） */}
      <div className="lg:sticky lg:top-6 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-5 lg:shadow-sm 2xl:static 2xl:h-full 2xl:overflow-y-auto">
        <p className="mb-4 text-center font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
          {buildingWord}參考 · {buildingWordEn.toUpperCase()}
        </p>

        {/* 城堡／堡壘模型圖：跟奇觴歷史側欄的圖片同一套語彙（置中標題直接寫名稱＋邊框） */}
        <h3 className="mb-2 text-center font-serif-tc text-sm font-bold text-brown">
          {title}
        </h3>
        <div className="relative mb-5 h-[150px] overflow-hidden rounded border border-border-gold bg-white">
          <DetailImageBox
            src={modelSrc}
            alt={`${civZh} ${civEn} ${buildingWord}模型`}
            icon="🏰"
            stretch
          />
        </div>

        {prototypes.length > 0 && (
          <>
            <p className="mb-3 flex items-center justify-center gap-2 font-serif-tc text-[15px] font-black text-brown">
              原型建築
              {prototypes.length > 1 && (
                <span className="rounded-full bg-parchment-header px-2 py-0.5 font-sans-tc text-[11px] font-bold text-brown-soft">
                  共 {prototypes.length} 處
                </span>
              )}
            </p>
            <div className="flex flex-col">
              {prototypes.map((item, i) => {
                const { zh, en } = splitName(item.name);
                return (
                  <div
                    key={item.name}
                    className={`flex items-baseline gap-2.5 py-2.5 ${
                      i === prototypes.length - 1
                        ? ""
                        : "border-b border-dashed border-border-gold"
                    }`}
                  >
                    {prototypes.length > 1 && (
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-gold-dark text-[10px] font-black text-white">
                        {i + 1}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-serif-tc text-[13.5px] font-black text-brown">
                        {zh}
                      </p>
                      {en && (
                        <p className="truncate font-mono text-[10.5px] text-gold-dark">
                          {en}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

// 「城堡考究／奇觀歷史」分頁：獨立一張卡片，不跟標題列或下面的清單／正文共邊——這是部落格
// 版面的分類切換，不是資料狀態，直接沿用 DetailViewSwitch 既有的 view 狀態切換，資料早就在
// 同一個頁面準備好，不用整頁重新載入。沒有奇觀資料的文明只顯示「OO考究」一個分頁。
function ViewTabs({
  buildingWord,
  hasWonderHistory,
}: {
  buildingWord: string;
  hasWonderHistory: boolean;
}) {
  const { setView } = useDetailView();
  return (
    // 寬度跟左邊側欄同寬（280px），上下對齊；分頁平分寬度
    <div className="mb-4 hidden lg:flex lg:w-[280px] lg:shrink-0 lg:gap-1 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-1 lg:shadow-sm">
      <span className="flex-1 rounded-lg bg-gold-dark px-5 py-2 text-center font-serif-tc text-sm font-black text-white">
        {buildingWord}考究
      </span>
      {hasWonderHistory && (
        <button
          type="button"
          onClick={() => setView("history")}
          className="flex-1 rounded-lg px-5 py-2 text-center font-serif-tc text-sm font-black text-brown-soft transition-colors duration-100 hover:bg-parchment-panel active:scale-95"
        >
          奇觀歷史
        </button>
      )}
    </div>
  );
}

// 一張原型照片（或還沒有照片時的佔位框）＋一行名稱。沒有卡片底、沒有邊框，照片本身圓角；
// 名稱中英同一行，太長才自然折行。編號只在多處原型時出現，對應正文「頂部取自…／左側取自…」的順序。
function PrototypeFigure({
  item,
  index,
  numbered,
  className,
  sizes,
}: {
  item: CastlePrototype;
  index: number;
  numbered: boolean;
  className?: string;
  sizes: string;
}) {
  const { zh, en } = splitName(item.name);
  const badge = numbered && (
    <span className="absolute left-2 top-2 z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gold-dark text-xs font-black text-white">
      {index + 1}
    </span>
  );
  return (
    <figure className={className}>
      {item.src ? (
        <Lightbox
          alt={item.name}
          triggerClassName="relative block aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-parchment-panel"
          full={
            <Image
              src={item.src}
              alt={item.name}
              fill
              className="object-contain"
              sizes="100vw"
            />
          }
          fullMaxWidthClassName="max-w-3xl"
        >
          {badge}
          <Image
            src={item.src}
            alt={item.name}
            fill
            className="object-cover brightness-[1.02] contrast-[.97] saturate-[.85]"
            sizes={sizes}
          />
          {/* 實景照的色溫跟去背模型差一級，罩一層羊皮紙 multiply 拉近 */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-parchment-header opacity-[.16] mix-blend-multiply"
          />
        </Lightbox>
      ) : (
        /* 佔位框：這一處原型的照片還沒補。留在版面上同一個位置，補進來時排版不會跳動 */
        <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-border-gold bg-parchment-panel">
          {badge}
          <PhotoPlaceholderIcon className="h-7 w-7 text-brown-soft/45" />
          <span className="text-xs text-brown-soft/70">尚無照片</span>
        </div>
      )}
      <figcaption className="px-0.5 pt-2 leading-snug">
        <span className="font-serif-tc text-[13.5px] font-black text-brown">
          {zh}
        </span>
        {en && (
          <span className="ml-1.5 font-mono text-[11.5px] text-gold-dark">
            {en}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

// 城堡考究分頁：遊戲模型是主圖（去背後直接浮在白底上，不加框、不放字），原型建築降成次要，
// 照片嵌在考據正文裡、字順著照片流過去。原型有幾處照片就有幾張，依數量換擺法：
//   一張 → 靠右浮動；兩張 → 右、左交錯，各浮在第一、二段前；三張以上 → 第一段之後接整寬圖列
//   （四張圖浮在四百字裡沒有足夠的字可繞，會擠成一團）。
// 字太少（< 250 字）也不浮動，直接走圖列——圖會孤零零掛在段落外面。
export default function CastleResearch({
  civZh,
  civEn,
  modelSrc,
  prototypes,
  reference,
  source,
  buildingWord = "城堡",
  buildingWordEn = "Castle",
  hasWonderHistory = false,
}: {
  civZh: string;
  civEn: string;
  modelSrc: string | null;
  prototypes: CastlePrototype[];
  reference: string | null;
  source?: string | null;
  /** 編年史文明的這座建築在遊戲中叫「堡壘」（Fort）而非「城堡」（Castle） */
  buildingWord?: string;
  buildingWordEn?: string;
  /** 這個文明是否有奇觀資料——沒有的話分頁只顯示「OO考究」一個，不出現空的奇觀歷史分頁 */
  hasWonderHistory?: boolean;
}) {
  const paragraphs = (reference ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chars = paragraphs.join("").length;
  const count = prototypes.length;
  const wrap =
    count > 0 && count <= 2 && chars >= 250 && paragraphs.length >= count;
  const title = `${civZh.replace(/人$/, "")}${buildingWord}`;

  const galleryCols =
    count <= 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-4";
  const gallery = count > 0 && !wrap && (
    // lg+ 已經有左側固定清單顯示同樣的原型照片，圖列只在手機／平板（沒有側欄空間）出現
    <div className="clear-both my-1 mb-5 lg:hidden">
      {count > 1 && (
        <p className="mb-2.5 flex items-center gap-2 font-serif-tc text-[15px] font-black text-brown">
          <span
            aria-hidden
            className="inline-block h-[15px] w-[4px] rounded-sm bg-gold-dark"
          />
          原型建築
          <span className="text-xs font-medium text-brown-soft">
            · 共 {count} 處
          </span>
        </p>
      )}
      <div className={`grid gap-3 ${galleryCols}`}>
        {prototypes.map((item, i) => (
          <PrototypeFigure
            key={item.name}
            item={item}
            index={i}
            numbered={count > 1}
            sizes={
              count <= 2
                ? "(min-width: 640px) 350px, 90vw"
                : "(min-width: 640px) 170px, 45vw"
            }
          />
        ))}
      </div>
    </div>
  );

  return (
    // lg+ 鋪一層跟卡片本身不同色的羊皮紙底，底下三張獨立卡片（分頁／清單／正文）才襯得出來，
    // 不然大家都是白底、卡片邊界會糊在一起分不出層次
    // 2xl+：外層頁面自己不會捲動（page.tsx 在這個斷點鎖死高度），文章比視窗高時要靠
    // 卡片內部自己捲，不然內容會被裁掉又捲不到——ScrollFadeBox 是既有做法（InfoSheet 同一套），
    // 沒有捲動祖先時會自動退回原本 auto-height 排版，2xl 以下不受影響
    <div className="lg:bg-parchment-panel lg:p-6 2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col">
      <ViewTabs
        buildingWord={buildingWord}
        hasWonderHistory={hasWonderHistory}
      />
      <div className="lg:flex lg:items-start lg:gap-4 2xl:h-full 2xl:min-h-0 2xl:items-stretch">
        <PrototypeSidebar
          prototypes={prototypes}
          modelSrc={modelSrc}
          civZh={civZh}
          civEn={civEn}
          title={title}
          buildingWord={buildingWord}
          buildingWordEn={buildingWordEn}
        />
        <article className="mx-auto w-full max-w-[760px] px-4 pb-10 pt-6 sm:px-7 sm:pt-7 lg:mx-0 lg:min-w-0 lg:flex-1 lg:max-w-none lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:px-10 lg:py-10 lg:shadow-sm 2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col">
          <ScrollFadeBox className="2xl:h-full">
            <div className="lg:mx-auto lg:max-w-[680px]">
              <p className="mb-2 font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
                {buildingWord}考究 · {buildingWordEn}
              </p>
              <h2 className="font-serif-tc text-3xl font-black leading-tight tracking-tight text-brown sm:text-[36px]">
                {title}
              </h2>
              {/* lg+ 已經有左側固定清單顯示原型數量與名稱，這裡不用再重複一次 */}
              <p className="mb-4 mt-1.5 flex flex-wrap items-center gap-2 text-[14.5px] text-brown-soft lg:hidden">
                <span className="rounded-full bg-gold-dark px-2.5 py-0.5 font-serif-tc text-xs font-bold text-white">
                  {count === 0 ? "無特定原型建築" : `原型 ${count} 處`}
                </span>
                {count > 0 && (
                  <span>
                    {prototypes.map((p) => splitName(p.name).zh).join("、")}
                  </span>
                )}
              </p>

              {/* 主圖：去背模型直接浮在白底上，不加框、不加底色、下面不放字——它就是焦點 */}
              <figure className="relative mb-6 h-[240px] sm:h-[380px] lg:mt-1">
                {modelSrc ? (
                  <Image
                    src={modelSrc}
                    alt={`${civZh} ${civEn} ${buildingWord}模型`}
                    fill
                    className="object-contain"
                    sizes="(min-width: 768px) 760px, 100vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">
                    🏰
                  </div>
                )}
              </figure>

              {paragraphs.length === 0 ? (
                <>
                  {gallery}
                  <p className="font-sans-tc text-[17px] leading-[2] text-brown-soft">
                    原型建築資料尚待考證。
                  </p>
                </>
              ) : (
                paragraphs.map((text, i) => {
                  const item = wrap ? prototypes[i] : undefined;
                  return (
                    <div
                      key={i}
                      className={i === 0 && !wrap ? "contents" : undefined}
                    >
                      {item && (
                        <PrototypeFigure
                          item={item}
                          index={i}
                          numbered={count > 1}
                          className={`lg:hidden ${
                            i % 2 === 0
                              ? "mb-3 w-full sm:float-right sm:mb-2 sm:ml-7 sm:w-[280px]"
                              : "mb-3 w-full sm:float-left sm:mb-2 sm:mr-7 sm:w-[260px]"
                          }`}
                          sizes="(min-width: 640px) 280px, 90vw"
                        />
                      )}
                      <p className="mb-4 text-justify font-sans-tc text-[17px] leading-[2] text-brown-soft">
                        {text}
                      </p>
                      {i === 0 && gallery}
                    </div>
                  );
                })
              )}

              {source && (
                <p className="clear-both mt-2 flex flex-wrap items-center gap-x-3 border-t border-border-gold pt-3.5 text-[13px] text-brown-soft">
                  <span className="font-serif-tc text-[11.5px] font-bold tracking-wider text-gold-dark">
                    來源
                  </span>
                  <a
                    href={source}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gold-dark underline decoration-border-gold underline-offset-4 hover:decoration-gold-dark"
                  >
                    AoE II Wiki · Castle → Design
                  </a>
                </p>
              )}
              <div className="clear-both" aria-hidden />
            </div>
          </ScrollFadeBox>
        </article>
      </div>
    </div>
  );
}
