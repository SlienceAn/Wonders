import { notFound } from "next/navigation";
import { civs, getCivBySlug, resolveCivCastle, slugify } from "@/lib/civs";
import PreloadAdjacentCastle from "@/components/PreloadAdjacentCastle";
import DetailHeader from "@/components/DetailHeader";
import DetailHomeLink from "@/components/DetailHomeLink";
import DetailVisitedToggle from "@/components/DetailVisitedToggle";
import DetailBottomBar from "@/components/DetailBottomBar";
import KeyboardCivNav from "@/components/KeyboardCivNav";
import SwipeCivNav from "@/components/SwipeCivNav";
import NavLink from "@/components/NavLink";
import PageTransition from "@/components/PageTransition";
import ChroniclesBadge from "@/components/ChroniclesBadge";

export function generateStaticParams() {
  return civs.map((civ) => ({ slug: slugify(civ.nameEn) }));
}

// 三視角（遊戲資訊／奇觀歷史／城堡考究）改成三個獨立子路由（page.tsx、history/page.tsx、
// castle/page.tsx）共用的殼層：標題列、換文明導覽（鍵盤／滑動／箭頭／預載鄰近城堡圖）、
// 手機版底部固定列，全部只需要掛載一次，不會因為切換視角重新渲染。
//
// 原本外層容器鎖 2xl:h-screen + overflow-hidden，讓遊戲資訊／城堡考究頁在桌機用內部
// 捲動（ScrollFadeBox）撐版面——但奇觀歷史這種長文閱讀頁被迫套用同一種鎖高內捲，使用者
// 捲到底部又要往回找內部捲軸，體驗很差（原則五）。改成一般頁面自然捲動＋寬度封頂
// 1200px，三個視角共用同一層殼層，不用再為了遷就閱讀頁而特別把這層狀態往上提。
export default async function CivDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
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
  const prevHref = `/civs/${slugify(prevCiv.nameEn)}`;
  const nextHref = `/civs/${slugify(nextCiv.nameEn)}`;

  // 資訊頁預設顯示城堡圖，換文明時最容易感覺到「圖片閃一下」就是這張——提前把上一個／
  // 下一個文明的城堡圖也預先載入
  const [prevCastleImage, nextCastleImage] = await Promise.all([
    resolveCivCastle(prevCiv.nameEn),
    resolveCivCastle(nextCiv.nameEn),
  ]);

  return (
    <div className="min-h-screen bg-parchment bg-[url(/images/paper.jpg)] bg-cover bg-center bg-no-repeat">
      <div className="relative mx-auto w-full md:w-[80%] 2xl:max-w-[1200px]">
        <PreloadAdjacentCastle prevSrc={prevCastleImage} nextSrc={nextCastleImage} />
        {/* 桌機：鍵盤左右方向鍵切換上一個／下一個文明 */}
        <KeyboardCivNav prevHref={prevHref} nextHref={nextHref} />
        {/* 手機／平板：左右滑動切換上一個／下一個文明 */}
        <SwipeCivNav prevHref={prevHref} nextHref={nextHref} />
        {/* 上/下一個文明：卡片外側翻頁箭頭。只在桌機（md+，滑鼠操作、沒有滑動手勢）顯示，
            是實際導覽入口；手機／平板改用左右滑動（SwipeCivNav）切換 */}
        <NavLink
          direction="prev"
          href={prevHref}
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
          href={nextHref}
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

        <div className="relative flex flex-col border border-border-gold bg-white shadow-sm">
          <DetailHeader
            backHref={`/civs/${slug}`}
            headerBack={<DetailHomeLink />}
            headerLeft={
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
            headerToolbar={<DetailVisitedToggle nameEn={civ.nameEn} />}
          />
          <PageTransition>{children}</PageTransition>
        </div>

        {/* 手機版底部留白：避開下方固定翻頁列的高度，避免遮住最後內容 */}
        <div className="h-[76px] shrink-0 md:hidden" aria-hidden />

        {/* 手機版底部固定列：貼在螢幕底部，不管捲到哪一段都能操作 */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border-gold bg-parchment-header shadow-[0_-4px_14px_rgba(74,53,32,0.15)] md:hidden">
          <DetailBottomBar nameEn={civ.nameEn} civNames={civNames} />
        </div>
      </div>
    </div>
  );
}
