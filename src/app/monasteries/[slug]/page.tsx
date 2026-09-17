import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MonasteryTopBar from "@/components/MonasteryTopBar";
import { getMonasteryArticle, getMonasteryGroups } from "@/lib/monasteries";
import { fetchWikiArticle } from "@/lib/wikipedia";
import { slugify } from "@/lib/civs";

export async function generateStaticParams() {
  const groups = await getMonasteryGroups();
  return groups.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const article = await getMonasteryArticle((await params).slug);
  if (!article) return {};
  return {
    title: `${article.group.styleName} · 修道院建築風格`,
    description: article.group.description ?? undefined,
  };
}

function WipIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 21h18" />
      <path d="M5 21V10l7-5 7 5v11" />
      <path d="M9 21v-6h6v6" />
      <path d="M3 10l9-6 9 6" />
    </svg>
  );
}

export default async function MonasteryArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const article = await getMonasteryArticle((await params).slug);
  if (!article) notFound();
  const { group, index, total } = article;
  const allGroups = await getMonasteryGroups();
  const counter = `建築風格 ${String(index + 1).padStart(2, "0")} / ${total}`;

  // 抓不到（維基條目改名、網路問題……）就退回 null，正文只顯示設計考據，不會讓整頁掛掉
  const realBuildingArticle = group.realBuilding
    ? await fetchWikiArticle(group.realBuilding.wikiTitle, group.realBuilding.wikiLang)
    : null;
  const realBuilding =
    group.realBuilding && realBuildingArticle
      ? {
          nameZh: group.realBuilding.nameZh,
          nameEn: group.realBuilding.nameEn,
          note: realBuildingArticle.paragraphs,
          photoSrc: realBuildingArticle.photoSrc ?? undefined,
        }
      : null;
  const uniqueCount = allGroups.filter((item) => item.kind === "unique").length;
  // 地區風格底下再依洲別分組用的計數，只計 style 項目
  const continentCounts = allGroups.reduce<Record<string, number>>((acc, item) => {
    if (item.continent) acc[item.continent] = (acc[item.continent] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-white lg:bg-parchment-panel">
      <MonasteryTopBar counter={counter} />

      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:flex lg:items-start lg:gap-4 lg:py-8">
        {/* 桌機（lg+）專用側欄：全部建築風格清單，取代原本頁尾的橫向縮圖列，
            點任一篇直接切換過去，目前這篇會 highlight。洲別分組加進來後清單變長，不再用
            sticky＋內部捲動（矮視窗會被裁切出捲動軸），改成跟著頁面一起往下捲、不設高度上限 */}
        <aside className="hidden shrink-0 lg:block lg:w-[280px]">
          <div className="lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-4 lg:shadow-sm">
            <div className="flex flex-col">
              {allGroups.map((item, i) => {
                const current = item.slug === group.slug;
                const prev = i > 0 ? allGroups[i - 1] : null;
                // 「地區風格」那一行拿掉了，只剩「文明專屬」還有自己的分類標題；
                // 地區風格改由下面的洲別標題（亞洲／歐洲／美洲）直接當作分類標題
                const showKindHeader =
                  item.kind === "unique" && (i === 0 || prev?.kind !== item.kind);
                // 洲別標題：換洲別、或剛從「文明專屬」接進來時顯示，樣式升級成跟
                // 「文明專屬」同一個量級（金色、加粗、大寫字距），不再是淡色小字
                const showContinentHeader =
                  item.kind === "style" &&
                  item.continent !== null &&
                  (prev?.kind !== item.kind || prev?.continent !== item.continent);
                return (
                  <div key={item.id}>
                    {showKindHeader && (
                      <p className="mb-1.5 mt-0 px-2 font-serif-tc text-[10.5px] font-black uppercase tracking-[0.1em] text-gold-dark">
                        文明專屬 · {uniqueCount}
                      </p>
                    )}
                    {showContinentHeader && (
                      <p className="mb-1.5 mt-3.5 px-2 font-serif-tc text-[10.5px] font-black uppercase tracking-[0.1em] text-gold-dark">
                        {item.continent}
                        <span className="font-sans-tc text-[10.5px] font-bold normal-case tracking-normal text-brown-soft">
                          {" "}
                          · {continentCounts[item.continent ?? ""] ?? 0}
                        </span>
                      </p>
                    )}
                    <Link
                      href={`/monasteries/${item.slug}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg py-2 pr-2 transition-colors ${
                        item.kind === "style" ? "pl-5" : "pl-2"
                      } ${
                        current
                          ? "border border-border-gold bg-parchment"
                          : "border border-transparent hover:bg-parchment-panel"
                      }`}
                    >
                      <span
                        className={`min-w-0 truncate font-serif-tc text-[13px] ${
                          current
                            ? "font-black text-brown"
                            : "font-bold text-brown-soft"
                        }`}
                      >
                        {item.styleName}
                      </span>
                      {item.kind === "unique" && (
                        <span className="ml-auto shrink-0 rounded-full bg-brown px-1.5 py-0.5 font-serif-tc text-[10px] font-black tracking-wide text-white">
                          專屬
                        </span>
                      )}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* 正文卡片：標題＋共用文明小圖示列（有資料才顯示），下方主內容目前先換成施工中提示 */}
        <article className="lg:min-w-0 lg:flex-1 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-9 lg:shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0">
              {/* 中文名／英文名同一行齊底線並排：只有「文明專屬」分類（styleName 本身就是
                  該文明名稱）才顯示英文，英文是同一個詞的音譯，跟中文並重。「地區風格」分類
                  （南亞、東南亞……）的 nameEn 其實是內部檔名，不是地區名稱的翻譯，容易讓人誤會
                  成同一件事，而且下面「現實原型建築」小節已經完整寫出真正的建築英文名，這裡
                  不用重複，直接不顯示 */}
              <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <h1 className="font-serif-tc text-3xl font-black leading-tight tracking-tight text-brown sm:text-[34px]">
                  {group.styleName}
                </h1>
                {group.kind === "unique" && (
                  <p className="font-serif-tc text-lg font-black tracking-wide text-gold-dark">
                    {group.nameEn}
                  </p>
                )}
              </div>
              {/* 手機看不到標題列裡的編號，補在標題下面 */}
              <p className="mt-2 font-mono text-xs font-bold tracking-wider text-brown-soft lg:hidden">
                {counter}
              </p>
            </div>

            {/* 共用文明圖徽列：右上角單排不換行，圖徽本身沒有框線／底色，
                沒有共用文明資料的風格不顯示。每個圖徽是可點擊連結（跳到該文明詳細頁），
                滑鼠移過去會浮出自訂樣式的提示框顯示文明中英文名稱（手機沒有 hover，
                點下去直接跳轉，等同一般連結行為） */}
            {group.civs.length > 0 && (
              <div className="shrink-0 sm:text-right">
                <p className="mb-1.5 font-serif-tc text-[10.5px] font-bold tracking-wide text-brown-soft">
                  共用文明
                </p>
                <div className="flex flex-nowrap gap-1.5 overflow-x-auto sm:justify-end sm:overflow-visible">
                  {group.civs.map((civ) => (
                    <Link
                      key={civ.nameEn}
                      href={`/civs/${slugify(civ.nameEn)}`}
                      className="group/civicon relative block h-8 w-8 shrink-0"
                    >
                      {civ.iconSrc ? (
                        <Image
                          src={civ.iconSrc}
                          alt={civ.nameZh}
                          fill
                          className="object-contain"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-serif-tc text-xs font-bold text-brown-soft">
                          {civ.nameZh.slice(0, 1)}
                        </span>
                      )}
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-brown px-2 py-1 font-serif-tc text-[11px] font-bold text-white opacity-0 shadow-lg transition-opacity duration-100 group-hover/civicon:opacity-100"
                      >
                        {civ.nameZh} {civ.nameEn}
                        <span
                          aria-hidden
                          className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent border-t-brown"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {group.description ? (
            // 設計考據已經查證好的風格：標題樣式對齊 CastleResearch.tsx／遊戲資訊頁
            // InfoSection 的標準寫法：金色短豎條＋文字，跟城堡考究同一套視覺語言
            <>
              {realBuilding?.photoSrc ? (
                // 有現實建築照片：標題下方先放一組「遊戲模型 vs 現實建築」小型對照，
                // 設計考據文字改成獨立一整行寬度（模型圖已經在對照列裡了，不用再並排放一次）
                <>
                  <div className="mt-6 flex items-center gap-3 sm:gap-4 lg:mt-8">
                    <div className="min-w-0 flex-1">
                      <div className="relative aspect-square overflow-hidden rounded-lg border border-border-gold bg-parchment-panel">
                        {group.imageSrc && (
                          <Image
                            src={group.imageSrc}
                            alt={`${group.styleName} 修道院模型`}
                            fill
                            className="object-contain p-2.5"
                            sizes="(min-width: 640px) 200px, 40vw"
                          />
                        )}
                      </div>
                      <p className="mt-2 text-center font-serif-tc text-[11px] font-bold text-brown-soft">
                        遊戲內模型
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="shrink-0 font-serif-tc text-lg font-black text-gold-dark"
                    >
                      →
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="relative aspect-square overflow-hidden rounded-lg border border-border-gold bg-parchment-panel">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={realBuilding.photoSrc}
                          alt={`${realBuilding.nameZh} ${realBuilding.nameEn}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-2 text-center font-serif-tc text-[11px] font-bold text-brown-soft">
                        現實建築
                      </p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <h2 className="mb-2 flex items-center gap-1.5 font-serif-tc text-sm font-black text-brown">
                      <span
                        aria-hidden
                        className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
                      />
                      設計考據
                    </h2>
                    <p className="font-sans-tc text-[14.5px] leading-relaxed text-brown">
                      {group.description}
                    </p>
                  </div>
                </>
              ) : (
                // 還沒有現實建築照片：維持原本遊戲模型圖＋設計考據左右並排的版面
                <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:gap-7 lg:mt-8">
                  <div className="mx-auto w-[200px] shrink-0 sm:mx-0">
                    <div className="relative h-[200px] w-[200px] overflow-hidden rounded-lg border border-border-gold bg-parchment-panel">
                      {group.imageSrc && (
                        <Image
                          src={group.imageSrc}
                          alt={`${group.styleName} 修道院模型`}
                          fill
                          className="object-contain p-2.5"
                          sizes="200px"
                        />
                      )}
                    </div>
                    <p className="mt-2 text-center font-serif-tc text-[11px] font-bold text-brown-soft">
                      遊戲內模型
                    </p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="mb-2 flex items-center gap-1.5 font-serif-tc text-sm font-black text-brown">
                      <span
                        aria-hidden
                        className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
                      />
                      設計考據
                    </h2>
                    <p className="font-sans-tc text-[14.5px] leading-relaxed text-brown">
                      {group.description}
                    </p>
                  </div>
                </div>
              )}

              {realBuilding && (
                // 現實原型建築：跟城堡考究的 realBuildings 同一套版面——標題（金色短豎條）
                // ＋照片＋維基百科抓來的文字段落，照片跟第一段並排，其餘段落在下方各自成段
                <>
                  <div className="my-6 h-px bg-border-gold/60" />
                  <div className="mb-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h2 className="flex items-center gap-1.5 font-serif-tc text-sm font-black text-brown">
                      <span
                        aria-hidden
                        className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
                      />
                      {realBuilding.nameZh}
                    </h2>
                    <span className="font-mono text-xs font-bold text-gold-dark">
                      {realBuilding.nameEn}
                    </span>
                  </div>
                  <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                    {realBuilding.photoSrc && (
                      <div className="mx-auto w-[220px] shrink-0 sm:mx-0">
                        {/* 照片來自維基百科（外部網域），用一般 img 而不是 next/image，
                            不用另外把維基的圖片網域加進 next.config 的白名單 */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={realBuilding.photoSrc}
                          alt={`${realBuilding.nameZh} ${realBuilding.nameEn}`}
                          className="h-[150px] w-full rounded-lg border border-border-gold object-cover"
                        />
                      </div>
                    )}
                    <p className="min-w-0 flex-1 font-sans-tc text-[14.5px] leading-relaxed text-brown">
                      {realBuilding.note[0]}
                    </p>
                  </div>
                  {realBuilding.note.slice(1).map((paragraph, i) => (
                    <p
                      key={i}
                      className="mt-4 font-sans-tc text-[14.5px] leading-relaxed text-brown"
                    >
                      {paragraph}
                    </p>
                  ))}
                </>
              )}
            </>
          ) : (
            // 施工中提示：設計考據還沒查證好的風格先顯示這個，取代真正的內容
            <div className="mt-6 flex min-h-[420px] flex-col items-center justify-center gap-3.5 rounded-xl border-[1.5px] border-dashed border-border-gold bg-parchment-panel px-8 py-12 text-center lg:mt-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-parchment">
                <WipIcon className="h-[26px] w-[26px] text-gold-dark" />
              </div>
              <div>
                <p className="mb-2 font-serif-tc text-base font-black text-brown">
                  修道院文章頁面仍在施工中
                </p>
                <p className="mx-auto max-w-[400px] font-sans-tc text-sm leading-relaxed text-brown-soft">
                  這個建築風格的設計考據與現實原型建築說明還在查證與撰寫中，補齊之後會換成完整的圖文說明，敬請見諒。
                </p>
              </div>
            </div>
          )}

          {/* 手機／平板專用導覽：桌機已經有側欄清單，這裡只在 lg 以下顯示 */}
          <nav className="mt-8 border-t border-border-gold pt-5 lg:hidden">
            <p className="mb-2.5 font-serif-tc text-xs font-bold tracking-[0.14em] text-gold-dark">
              全部 {total} 種建築風格
            </p>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {allGroups.map((item) => {
                const current = item.slug === group.slug;
                return (
                  <Link
                    key={item.id}
                    href={`/monasteries/${item.slug}`}
                    aria-current={current ? "page" : undefined}
                    className={`flex w-[92px] shrink-0 flex-col items-center rounded-lg border p-1.5 transition-colors ${
                      current
                        ? "border-gold-dark bg-parchment-header"
                        : "border-border-gold bg-parchment-panel hover:border-gold-dark"
                    }`}
                  >
                    <span className="relative block h-14 w-full">
                      {item.imageSrc && (
                        <Image
                          src={item.imageSrc}
                          alt=""
                          fill
                          className="object-contain"
                          sizes="92px"
                        />
                      )}
                    </span>
                    <span
                      className={`mt-1 text-center font-mono text-[11px] font-bold leading-tight ${
                        current ? "text-brown" : "text-brown-soft"
                      }`}
                    >
                      {item.styleName}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </article>
      </div>
    </div>
  );
}
