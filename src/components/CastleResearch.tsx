import Image from "next/image";
import Lightbox from "@/components/Lightbox";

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

// 桌機（lg+）專用的固定原型清單：貼在視窗上緣，捲動右側正文時不跟著移動，讀者隨時能看到
// 「現在講的城堡到底參考了哪些建築」，取代原本要穿插在文章裡的浮貼圖／底部圖列。
// 手機／平板沒有側欄空間，維持原本的浮貼／圖列排法（見下面 gallery、PrototypeFigure 的
// lg:hidden）。
function PrototypeSidebar({ prototypes }: { prototypes: CastlePrototype[] }) {
  if (prototypes.length === 0) return null;
  return (
    <aside className="hidden shrink-0 border-r border-border-gold bg-parchment-panel lg:block lg:w-[260px]">
      <div className="lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:px-5 lg:py-7">
        <p className="flex items-center gap-2 font-serif-tc text-[15px] font-black text-brown">
          <span aria-hidden className="inline-block h-[13px] w-[3px] shrink-0 rounded-sm bg-gold-dark" />
          原型建築
          {prototypes.length > 1 && (
            <span className="rounded-full bg-parchment-header px-2 py-0.5 font-sans-tc text-[11px] font-bold text-brown-soft">
              共 {prototypes.length} 處
            </span>
          )}
        </p>
        <div className="mt-4 flex flex-col gap-1">
          {prototypes.map((item, i) => {
            const { zh, en } = splitName(item.name);
            return (
              <div key={item.name} className="flex items-center gap-2.5 rounded-lg p-1.5">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-white">
                  {item.src ? (
                    <Image src={item.src} alt={item.name} fill className="object-cover" sizes="64px" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PhotoPlaceholderIcon className="h-4 w-4 text-brown-soft/40" />
                    </div>
                  )}
                  {prototypes.length > 1 && (
                    <span className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold-dark text-[9px] font-black text-white">
                      {i + 1}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif-tc text-[13px] font-black text-brown">{zh}</p>
                  {en && <p className="truncate font-mono text-[10.5px] text-gold-dark">{en}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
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
          full={<Image src={item.src} alt={item.name} fill className="object-contain" sizes="100vw" />}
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
        <span className="font-serif-tc text-[13.5px] font-black text-brown">{zh}</span>
        {en && <span className="ml-1.5 font-mono text-[11.5px] text-gold-dark">{en}</span>}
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
}) {
  const paragraphs = (reference ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chars = paragraphs.join("").length;
  const count = prototypes.length;
  const wrap = count > 0 && count <= 2 && chars >= 250 && paragraphs.length >= count;
  const title = `${civZh.replace(/人$/, "")}${buildingWord}`;

  const galleryCols =
    count <= 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-4";
  const gallery = count > 0 && !wrap && (
    // lg+ 已經有左側固定清單顯示同樣的原型照片，圖列只在手機／平板（沒有側欄空間）出現
    <div className="clear-both my-1 mb-5 lg:hidden">
      {count > 1 && (
        <p className="mb-2.5 flex items-center gap-2 font-serif-tc text-[15px] font-black text-brown">
          <span aria-hidden className="inline-block h-[15px] w-[4px] rounded-sm bg-gold-dark" />
          原型建築
          <span className="text-xs font-medium text-brown-soft">· 共 {count} 處</span>
        </p>
      )}
      <div className={`grid gap-3 ${galleryCols}`}>
        {prototypes.map((item, i) => (
          <PrototypeFigure
            key={item.name}
            item={item}
            index={i}
            numbered={count > 1}
            sizes={count <= 2 ? "(min-width: 640px) 350px, 90vw" : "(min-width: 640px) 170px, 45vw"}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="lg:flex lg:items-start">
      <PrototypeSidebar prototypes={prototypes} />
      <article className="mx-auto w-full max-w-[760px] px-4 pb-10 pt-6 sm:px-7 sm:pt-7 lg:mx-0 lg:min-w-0 lg:flex-1 lg:max-w-none lg:px-10 lg:py-10">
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
            {count > 0 && <span>{prototypes.map((p) => splitName(p.name).zh).join("、")}</span>}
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
              <div className="flex h-full items-center justify-center text-4xl">🏰</div>
            )}
          </figure>

          {paragraphs.length === 0 ? (
            <>
              {gallery}
              <p className="font-sans-tc text-[17px] leading-[2] text-brown-soft">原型建築資料尚待考證。</p>
            </>
          ) : (
            paragraphs.map((text, i) => {
              const item = wrap ? prototypes[i] : undefined;
              return (
                <div key={i} className={i === 0 && !wrap ? "contents" : undefined}>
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
              <span className="font-serif-tc text-[11.5px] font-bold tracking-wider text-gold-dark">來源</span>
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
      </article>
    </div>
  );
}
