import Link from "next/link";
import DetailImageBox from "@/components/DetailImageBox";
import ScrollFadeBox from "@/components/ScrollFadeBox";

export type CastlePrototype = { name: string; src: string | null };
export type CastleRealBuilding = {
  nameZh: string;
  nameEn: string;
  /** 一則一段，對應維基條目原本的分節，照原順序逐段顯示，不合併成一大段 */
  note: string[];
  /** 維基百科提供的縮圖網址（外部網域），沒有照片時留空 */
  photoSrc?: string;
};

// 正文卡片目前用「施工中」提示取代真正的考據內容（見下面 CastleResearchWipIcon 與
// return 裡的施工中區塊），這裡先畫個屋頂輪廓，跟其他佔位圖示一樣走 stroke-based 簡筆風格。
function CastleResearchWipIcon({ className }: { className?: string }) {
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

function splitName(name: string): { zh: string; en: string } {
  const [zh, ...rest] = name.split(" ");
  return { zh, en: rest.join(" ") };
}

// 桌機（lg+）專用的固定側欄：跟奇觀歷史頁的側欄同一套版面（標籤＋模型圖＋清單），
// 寬度、分頁列寬度都對齊（280px），切換「OO考究／奇觀歷史」分頁時不會一大一小。
// 原型清單純文字條列、不放縮圖——這份清單只是索引，實際照片留給讀者點正文裡的
// 連結／圖列看原尺寸。高度只跟著自己的內容走（不設 max-height/overflow-y-auto），
// 內容比正文短就矮、比正文長也不會被裁切，捲動交給整個頁面，不用在側欄裡面再包
// 一層獨立捲動。手機／平板沒有側欄空間，直接隱藏（見下面 hidden lg:block）。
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
    <aside className="hidden shrink-0 lg:block lg:w-[280px] 2xl:max-h-full">
      {/* lg~xl：頁面本身會捲動，用 sticky 固定在視窗上緣。2xl+：外層鎖固定高度、
          由文章欄自己內部捲動，側欄改用 max-h-full 讓高度跟著自己的內容走（不再跟
          右邊正文卡片強制同高），只有內容長到超過可用高度時才加 overflow-y-auto
          自己捲，純粹防止極端情況被裁掉 */}
      <div className="lg:sticky lg:top-6 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-5 lg:shadow-sm 2xl:static 2xl:max-h-full 2xl:overflow-y-auto">
        <p className="mb-4 text-center font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark">
          {buildingWord}參考 · {buildingWordEn.toUpperCase()}
        </p>

        {/* 城堡／堡壘模型圖：跟奇觴歷史側欄的圖片同一套語彙（置中標題直接寫名稱＋邊框） */}
        <h3 className="mb-2 text-center font-sans-tc text-sm font-bold text-brown">
          {title}
        </h3>
        <div className="relative mb-5 h-[150px] overflow-hidden rounded border border-border-gold bg-white p-3">
          <DetailImageBox
            src={modelSrc}
            alt={`${civZh} ${civEn} ${buildingWord}模型`}
            icon="🏰"
            stretch
          />
        </div>

        {prototypes.length > 0 && (
          <>
            <p className="mb-3 flex items-center justify-center gap-2 font-sans-tc text-[15px] font-black text-brown">
              原型建築
              {prototypes.length > 1 && (
                <span className="rounded-full bg-parchment-header px-2 py-0.5 font-serif-tc text-[11px] font-bold text-brown-soft">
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
                    {prototypes.length > 1 ? (
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-gold-dark text-[10px] font-black text-white">
                        {i + 1}
                      </span>
                    ) : (
                      <span
                        aria-hidden
                        className="shrink-0 text-[6px] text-gold-dark"
                      >
                        ●
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-sans-tc text-[13.5px] font-black text-brown">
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
// 版面的分類切換，點擊即導航到對應子路由（原則二），不是 client state。沒有奇觀資料的
// 文明只顯示「OO考究」一個分頁。
function ViewTabs({
  buildingWord,
  hasWonderHistory,
  historyHref,
}: {
  buildingWord: string;
  hasWonderHistory: boolean;
  historyHref: string;
}) {
  return (
    // 寬度跟左邊側欄同寬（280px）；分頁平分寬度。上下間距交給外層 leftCol 的 gap-4，
    // 這裡不再自己留 mb-4（否則跟 gap 疊加變兩倍）
    <div className="hidden lg:flex lg:w-[280px] lg:shrink-0 lg:gap-1 lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:p-1 lg:shadow-sm">
      <span className="flex-1 rounded-lg bg-gold-dark px-5 py-2 text-center font-sans-tc text-sm font-black text-white">
        {buildingWord}考究
      </span>
      {hasWonderHistory && (
        <Link
          href={historyHref}
          className="flex-1 rounded-lg px-5 py-2 text-center font-sans-tc text-sm font-black text-brown-soft transition-colors duration-100 hover:bg-parchment-panel active:scale-95"
        >
          奇觀歷史
        </Link>
      )}
    </div>
  );
}

// 城堡考究分頁：側欄（模型圖＋原型清單）維持既有版面。正文卡片預設仍顯示「施工中」提示——
// 大多數文明的考據文字（reference）雖然已經有了，但「現實原型建築」科普（realBuildings）還沒有，
// 只有補齊 realBuildings 的文明才會換成「設計考據／現實原型建築」正文，其餘維持施工中，
// 避免 reference 一填好就整批文明同時切換、還沒查證的部分跟著曝光。
export default function CastleResearch({
  civZh,
  civEn,
  modelSrc,
  prototypes,
  reference,
  buildingWord = "城堡",
  buildingWordEn = "Castle",
  hasWonderHistory = false,
  historyHref,
  realBuildings = [],
}: {
  civZh: string;
  civEn: string;
  modelSrc: string | null;
  prototypes: CastlePrototype[];
  /** 考據正文與出處 */
  reference: string | null;
  source?: string | null;
  /** 編年史文明的這座建築在遊戲中叫「堡壘」（Fort）而非「城堡」（Castle） */
  buildingWord?: string;
  buildingWordEn?: string;
  /** 這個文明是否有奇觀資料——沒有的話分頁只顯示「OO考究」一個，不出現空的奇觀歷史分頁 */
  hasWonderHistory?: boolean;
  /** 「奇觀歷史」分頁連去的子路由，hasWonderHistory 為 true 時才會用到 */
  historyHref?: string;
  /** 原型建築本身的現實科普，可能不只一座（如蒙古）；非空陣列時正文卡片才會換成正式內容，
   * 每座建築各自一個標題＋照片＋段落區塊，中間用分隔線隔開，空陣列時維持施工中提示 */
  realBuildings?: CastleRealBuilding[];
}) {
  const count = prototypes.length;
  const title = `${civZh.replace(/人$/, "")}${buildingWord}`;

  return (
    // lg+ 鋪一層跟卡片本身不同色的羊皮紙底，底下三張獨立卡片（分頁／清單／正文）才襯得出來，
    // 不然大家都是白底、卡片邊界會糊在一起分不出層次
    // 2xl+：外層頁面自己不會捲動（page.tsx 在這個斷點鎖死高度），文章比視窗高時要靠
    // 卡片內部自己捲，不然內容會被裁掉又捲不到——ScrollFadeBox 是既有做法（InfoSheet 同一套），
    // 沒有捲動祖先時會自動退回原本 auto-height 排版，2xl 以下不受影響
    <div className="lg:bg-parchment-panel lg:p-6 2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col">
      {/* 分頁列＋側欄收進同一個左欄直向堆疊，這個左欄再跟正文卡片並排（items-start）——
          正文卡片的頂端因此直接對齊分頁列的頂端，不是對齊側欄的頂端（側欄比分頁列矮一截） */}
      <div className="lg:flex lg:items-start lg:gap-4 2xl:h-full 2xl:min-h-0">
        <div className="lg:flex lg:w-[280px] lg:shrink-0 lg:flex-col lg:gap-4">
          <ViewTabs
            buildingWord={buildingWord}
            hasWonderHistory={hasWonderHistory}
            historyHref={historyHref ?? "#"}
          />
          <PrototypeSidebar
            prototypes={prototypes}
            modelSrc={modelSrc}
            civZh={civZh}
            civEn={civEn}
            title={title}
            buildingWord={buildingWord}
            buildingWordEn={buildingWordEn}
          />
        </div>
        <article className="mx-auto w-full max-w-[760px] px-4 pb-10 pt-6 sm:px-7 sm:pt-7 lg:mx-0 lg:min-w-0 lg:flex-1 lg:max-w-none lg:rounded-xl lg:border lg:border-border-gold lg:bg-white lg:pl-10 lg:pr-10 lg:py-10 lg:shadow-sm 2xl:flex 2xl:h-full 2xl:min-h-0 2xl:flex-col 2xl:pr-0">
          {/* 2xl+ 內容改用內部捲動軸，卡片右側 padding 挪到 ScrollFadeBox 自己的 pr-10，
              讓捲軸貼齊卡片右邊框，不再跟框線之間空出一大段（卡片右側 padding 歸零，
              捲軸右邊沒有東西可以再空） */}
          <ScrollFadeBox className="2xl:h-full 2xl:pr-10">
            {/* 不設 max-width：這張卡片本身寬度就是版面（外層容器 80% 寬扣掉側欄）決定好的，
                內容直接吃滿卡片可用寬度，不用再疊一層更窄的欄寬，避免兩側留白過多 */}
            <div>
              {/* lg+ 分頁列本身就寫著「OO考究」了，這行是重複資訊，只在手機／平板
                  （沒有分頁列可看）顯示，當標題上方的小標 */}
              <p className="mb-2 font-sans-tc text-xs font-bold tracking-[0.16em] text-gold-dark lg:hidden">
                {buildingWord}考究 · {buildingWordEn}
              </p>
              {/* lg+ 側欄（PrototypeSidebar）已經有同一個標題了，這裡只在手機／平板
                  （沒有側欄可看）顯示，避免兩邊重複 */}
              <h2 className="font-sans-tc text-3xl font-black leading-tight tracking-tight text-brown sm:text-[36px] lg:hidden">
                {title}
              </h2>
              {/* lg+ 已經有左側固定清單顯示原型數量與名稱，這裡不用再重複一次 */}
              <p className="mb-4 mt-1.5 flex flex-wrap items-center gap-2 text-[14.5px] text-brown-soft lg:hidden">
                <span className="rounded-full bg-gold-dark px-2.5 py-0.5 font-sans-tc text-xs font-bold text-white">
                  {count === 0 ? "無特定原型建築" : `原型 ${count} 處`}
                </span>
                {count > 0 && (
                  <span>
                    {prototypes.map((p) => splitName(p.name).zh).join("、")}
                  </span>
                )}
              </p>

              {realBuildings.length > 0 ? (
                // 正式內容：遊戲模型圖側欄已經有了，這裡不重複放；現實原型建築小節才放照片
                // （這是讀者還沒看過的東西），照片跟文字在這個小節內左右並排。原型建築可能不只
                // 一座（如蒙古的哈拉和林／元大都／索永布），每座各自一個標題＋照片＋段落區塊，
                // 中間用一條細分隔線隔開；只有一座時看起來跟單篇完全一樣，不會多一條線
                <>
                  {reference && (
                    <>
                      {/* 標題樣式對齊遊戲資訊頁 InfoSection 的標準寫法：金色短豎條＋文字 */}
                      <h3 className="mb-2 flex items-center gap-1.5 font-sans-tc text-base font-black text-brown">
                        <span
                          aria-hidden
                          className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
                        />
                        設計考據
                      </h3>
                      <p className="mb-6 text-justify font-serif-tc text-[14.5px] leading-relaxed text-brown">
                        {reference}
                      </p>
                      <div className="mb-6 h-px bg-border-gold/60" />
                    </>
                  )}
                  {realBuildings.map((building, buildingIndex) => (
                    <div key={building.nameZh}>
                      {buildingIndex > 0 && (
                        <div className="my-6 h-px bg-border-gold/60" />
                      )}
                      {/* 「現實原型建築」這個分類字樣不重複講，直接用建築本身的名稱當標題 */}
                      <div className="mb-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <h3 className="flex items-center gap-1.5 font-sans-tc text-base font-black text-brown">
                          <span
                            aria-hidden
                            className="inline-block h-3 w-[3px] rounded-sm bg-gold-dark"
                          />
                          {building.nameZh}
                        </h3>
                        <span className="font-mono text-xs font-bold text-gold-dark">
                          {building.nameEn}
                        </span>
                      </div>
                      <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                        {building.photoSrc && (
                          <div className="mx-auto w-[220px] shrink-0 sm:mx-0">
                            {/* 照片來自維基百科（外部網域），用一般 img 而不是 next/image，
                                不用另外把維基的圖片網域加進 next.config 的白名單 */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={building.photoSrc}
                              alt={`${building.nameZh} ${building.nameEn}`}
                              className="h-[150px] w-full rounded-lg border border-border-gold object-cover"
                            />
                          </div>
                        )}
                        <p className="min-w-0 flex-1 text-justify font-serif-tc text-[14.5px] leading-relaxed text-brown">
                          {building.note[0]}
                        </p>
                      </div>
                      {building.note.slice(1).map((paragraph, i) => (
                        <p
                          key={i}
                          className="mt-4 text-justify font-serif-tc text-[14.5px] leading-relaxed text-brown"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  ))}
                </>
              ) : (
                // 施工中提示：取代原本的主圖＋考據段落，填滿正文卡片剩餘空間。
                // 標題列、手機版原型徽章維持原樣不受影響
                <div className="flex min-h-[420px] flex-col items-center justify-center gap-3.5 rounded-xl border-[1.5px] border-dashed border-border-gold bg-parchment-panel px-8 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-parchment">
                    <CastleResearchWipIcon className="h-[26px] w-[26px] text-gold-dark" />
                  </div>
                  <div>
                    <p className="mb-2 font-sans-tc text-base font-black text-brown">
                      {buildingWord}考究頁面仍在施工中
                    </p>
                    <p className="mx-auto max-w-[400px] font-serif-tc text-sm leading-relaxed text-brown-soft">
                      這座{buildingWord}的考據內容還在查證與撰寫中，補齊之後會換成完整的圖文說明，敬請見諒。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </ScrollFadeBox>
        </article>
      </div>
    </div>
  );
}
