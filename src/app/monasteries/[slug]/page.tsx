import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MonasteryTopBar from "@/components/MonasteryTopBar";
import { getMonasteryArticle, getMonasteryGroups } from "@/lib/monasteries";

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
  const uniqueCount = allGroups.filter((item) => item.kind === "unique").length;
  const styleCount = total - uniqueCount;

  return (
    <div className="min-h-screen bg-white lg:bg-parchment-panel">
      <MonasteryTopBar counter={counter} />

      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:flex lg:items-start lg:gap-4 lg:py-8">
        {/* 桌機（lg+）專用側欄：全部建築風格清單，取代原本頁尾的橫向縮圖列，
            點任一篇直接切換過去，目前這篇會 highlight */}
        <aside className="hidden shrink-0 lg:block lg:w-[280px]">
          <div className="lg:sticky lg:top-20 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-4 lg:shadow-sm">
            <p className="mb-3 text-center font-serif-tc text-xs font-bold tracking-[0.14em] text-gold-dark">
              全部建築風格 · {total}
            </p>
            <div className="flex max-h-[calc(100vh-180px)] flex-col overflow-y-auto">
              {allGroups.map((item, i) => {
                const current = item.slug === group.slug;
                const showHeader = i === 0 || allGroups[i - 1].kind !== item.kind;
                return (
                  <div key={item.id}>
                    {showHeader && (
                      <p
                        className={`mb-1.5 px-2 font-serif-tc text-[10.5px] font-black uppercase tracking-[0.1em] text-gold-dark ${
                          i === 0 ? "mt-0" : "mt-3.5"
                        }`}
                      >
                        {item.kind === "unique" ? "文明專屬" : "地區風格"} ·{" "}
                        {item.kind === "unique" ? uniqueCount : styleCount}
                      </p>
                    )}
                    <Link
                      href={`/monasteries/${item.slug}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors ${
                        current
                          ? "border border-border-gold bg-parchment"
                          : "border border-transparent hover:bg-parchment-panel"
                      }`}
                    >
                      <span className="w-5 shrink-0 font-mono text-[10.5px] font-bold text-gold-dark">
                        {String(i + 1).padStart(2, "0")}
                      </span>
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
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="mb-2 font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
                修道院 · 建築風格
              </p>
              <h1 className="font-serif-tc text-3xl font-black leading-tight tracking-tight text-brown sm:text-[36px]">
                {group.styleName}
              </h1>
              <p className="mt-1.5 font-mono text-sm text-brown-soft">
                {group.nameEn}
              </p>
              {/* 手機看不到標題列裡的編號，補在標題下面 */}
              <p className="mt-2 font-mono text-xs font-bold tracking-wider text-brown-soft lg:hidden">
                {counter}
              </p>
            </div>

            {/* 共用文明小圖示列：右上角圓形頭像堆疊，沒有共用文明資料的風格不顯示 */}
            {group.civs.length > 0 && (
              <div className="shrink-0 text-right">
                <p className="mb-1.5 font-serif-tc text-[10.5px] font-bold tracking-wide text-brown-soft">
                  共用文明
                </p>
                <div className="flex">
                  {group.civs.map((civ, i) => (
                    <span
                      key={civ.nameEn}
                      title={civ.nameZh}
                      className="relative block h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-white bg-parchment-header ring-1 ring-border-gold"
                      style={{ marginLeft: i === 0 ? 0 : -9 }}
                    >
                      {civ.iconSrc ? (
                        <Image
                          src={civ.iconSrc}
                          alt={civ.nameZh}
                          fill
                          className="object-contain p-1"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-serif-tc text-xs font-bold text-brown-soft">
                          {civ.nameZh.slice(0, 1)}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 施工中提示：取代原本的設計考據／現實原型建築／共用文明段落 */}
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
