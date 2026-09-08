import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MonasteryTopBar from "@/components/MonasteryTopBar";
import { getMonasteryArticle, getMonasteryGroups } from "@/lib/monasteries";
import { slugify } from "@/lib/civMeta";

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

function Bar() {
  return <span aria-hidden className="inline-block h-[17px] w-[4px] shrink-0 rounded-sm bg-gold-dark" />;
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2.5 flex items-center gap-2.5 font-serif-tc text-xl font-black text-brown">
      <Bar />
      {children}
    </h2>
  );
}

export default async function MonasteryArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const article = await getMonasteryArticle((await params).slug);
  if (!article) notFound();
  const { group, index, total, prev, next } = article;
  const allGroups = await getMonasteryGroups();
  const counter = `建築風格 ${String(index + 1).padStart(2, "0")} / ${total}`;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MonasteryTopBar counter={counter} />

      {/* 單欄 720px：這一頁是拿來讀的，欄寬直接鎖在舒適的行長上，不隨螢幕變寬 */}
      <main className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-16 sm:px-6">
        <header className="pt-8 sm:pt-9">
          <p className="mb-2.5 font-serif-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
            修道院 · 建築風格
          </p>
          <h1 className="font-serif-tc text-3xl font-black leading-tight tracking-tight text-brown sm:text-[38px]">
            {group.styleName}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-brown-soft">
            <span className="rounded-full bg-gold-dark px-2.5 py-0.5 font-serif-tc text-xs font-bold text-white">
              {group.civs.length === 1 ? "文明限定" : `${group.civs.length} 個文明共用`}
            </span>
            <span>{group.civs.map((civ) => civ.nameZh).join("、")}</span>
          </div>
          {/* 手機看不到標題列裡的編號，補在標題下面，讀者才知道自己在 17 篇的哪裡 */}
          <p className="mt-2 font-mono text-xs font-bold tracking-wider text-brown-soft md:hidden">
            {counter}
          </p>
        </header>

        <figure className="mt-5 overflow-hidden rounded-2xl border border-border-gold">
          <div className="relative h-[230px] bg-parchment sm:h-[360px]">
            {group.imageSrc ? (
              <Image
                src={group.imageSrc}
                alt={`${group.styleName}的修道院模型`}
                fill
                priority
                className="object-contain p-4 sm:p-5"
                sizes="(min-width: 768px) 720px, 100vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-brown-soft">
                尚無模型圖
              </div>
            )}
          </div>
          <figcaption className="border-t border-border-gold bg-parchment-panel px-4 py-2 font-serif-tc text-xs font-bold tracking-wide text-brown-soft">
            遊戲內模型 · Monastery
          </figcaption>
        </figure>

        <div className="flex flex-col gap-8 pt-8">
          {group.description && (
            <section>
              <SectionHeading>設計考據</SectionHeading>
              <p className="font-sans-tc text-[17px] leading-[2] text-brown-soft">
                {group.description}
              </p>
            </section>
          )}

          <section>
            <SectionHeading>現實原型建築</SectionHeading>
            {group.realBuilding ? (
              <>
                {group.realImageSrc && (
                  <figure className="mb-4 overflow-hidden rounded-xl border border-border-gold">
                    <div className="relative aspect-[16/9] bg-parchment-panel">
                      <Image
                        src={group.realImageSrc}
                        alt={group.realBuilding.name}
                        fill
                        className="object-cover brightness-[1.02] contrast-[.97] saturate-[.82]"
                        sizes="(min-width: 768px) 720px, 100vw"
                      />
                      {/* 實景照的色溫跟去背模型差一整級，罩一層羊皮紙 multiply 拉近 */}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-parchment-header opacity-[.18] mix-blend-multiply"
                      />
                    </div>
                    <figcaption className="border-t border-border-gold bg-parchment-panel px-4 py-2 font-serif-tc text-xs font-bold tracking-wide text-brown-soft">
                      {group.realBuilding.name.split(" ")[0]}　實景
                    </figcaption>
                  </figure>
                )}
                <p className="mb-2 font-serif-tc text-base font-black text-brown">
                  {group.realBuilding.name}
                </p>
                <p className="font-sans-tc text-[17px] leading-[2] text-brown-soft">
                  {group.realBuilding.note}
                </p>
              </>
            ) : (
              /* 空狀態不留白：明講「還沒整理」，讀者才知道那裡之後會有東西，
                 而不是以為這個風格沒有原型 */
              <div className="rounded-xl border border-dashed border-border-gold bg-parchment-panel px-5 py-4">
                <p className="mb-1.5 font-serif-tc text-sm font-bold text-brown">還沒整理</p>
                <p className="font-sans-tc text-[15px] leading-relaxed text-brown-soft">
                  這個風格的現實原型建築與照片還沒補上。補齊之後，這裡會是一張實景照，加上那座建築本身的科普。
                </p>
              </div>
            )}
          </section>

          <section>
            <SectionHeading>
              {group.civs.length === 1 ? "使用這個風格的文明" : "共用這個風格的文明"}
            </SectionHeading>
            {group.civs.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {group.civs.map((civ) => (
                  <Link
                    key={civ.nameEn}
                    href={`/civs/${slugify(civ.nameEn)}`}
                    className="flex min-h-14 items-center gap-3 rounded-xl border border-border-gold bg-parchment-panel px-3.5 py-2.5 transition-colors hover:border-gold-dark hover:bg-parchment"
                  >
                    <span className="relative block h-[34px] w-[34px] shrink-0">
                      {civ.iconSrc ? (
                        <Image
                          src={civ.iconSrc}
                          alt=""
                          width={34}
                          height={34}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center rounded-full bg-parchment-header text-xs font-bold text-brown-soft">
                          {civ.nameEn.slice(0, 1)}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif-tc text-[15px] font-bold leading-snug text-brown">
                        {civ.nameZh}
                        <span className="ml-1.5 text-xs font-normal text-brown-soft">
                          {civ.nameEn}
                        </span>
                      </span>
                      <span className="block text-xs leading-snug text-brown-soft">
                        {civ.civType}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="font-sans-tc text-base text-brown-soft">所屬文明尚未整理</p>
            )}
          </section>
        </div>

        <nav className="mt-10 border-t border-border-gold pt-6">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Link
              href={`/monasteries/${prev.slug}`}
              className="flex flex-col gap-0.5 rounded-xl border border-border-gold px-4 py-3 transition-colors hover:border-gold-dark"
            >
              <span className="font-serif-tc text-[11.5px] font-bold tracking-wider text-gold-dark">
                ← 上一種
              </span>
              <span className="font-serif-tc text-[15px] font-black text-brown">
                {prev.styleName}
              </span>
            </Link>
            <Link
              href={`/monasteries/${next.slug}`}
              className="flex flex-col gap-0.5 rounded-xl border border-border-gold px-4 py-3 transition-colors hover:border-gold-dark sm:text-right"
            >
              <span className="font-serif-tc text-[11.5px] font-bold tracking-wider text-gold-dark">
                下一種 →
              </span>
              <span className="font-serif-tc text-[15px] font-black text-brown">
                {next.styleName}
              </span>
            </Link>
          </div>

          <p className="mb-2.5 mt-6 font-serif-tc text-xs font-bold tracking-[0.14em] text-gold-dark">
            全部 {total} 種建築風格
          </p>
          {/* 橫向縮圖列：不用回索引頁也能直接跳到任何一篇，目前這一篇highlight */}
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
                    className={`mt-1 text-center font-serif-tc text-[11px] font-bold leading-tight ${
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
      </main>
    </div>
  );
}
