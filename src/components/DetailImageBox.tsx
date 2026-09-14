import Image from "next/image";
import Lightbox from "@/components/Lightbox";

type Props = {
  src: string | null;
  alt: string;
  icon: string;
  /** 奇觀歷史頁需要撐滿欄位高度當主視覺；遊戲資訊頁內容較短，維持固定比例就好，不撐滿高度留下空白 */
  stretch?: boolean;
  /** 只有目前預設可見的那個分頁（遊戲資訊）該搶先載入——DetailViewSwitch 把三個分頁的內容
   * 都放在 DOM 裡（只用 hidden/contents 切換顯示），若每處都放 priority，等於同時搶跑
   * 載入三張圖，反而拖慢真正看得到的那張。預設 false，只有呼叫端明確知道自己是預設分頁
   * 時才打開 */
  priority?: boolean;
};

// 詳細頁單張圖片顯示框：奇觀歷史頁放奇觀圖，遊戲資訊頁放城堡圖，各自只顯示一張圖，
// 不再需要 WonderCastleViewer 原本的奇觀／城堡切換分頁邏輯。
// 圖片可點擊放大成全螢幕燈箱檢視細節（共用 Lightbox 元件）。
//
// 2xl 的高度上限原本是 560px，但這個框的父層是 min-h-0 flex-1，在 2xl:h-screen 的固定高
// 版面下會吃滿整欄——上限比父層矮多少，圖片下方就空多少。實測 1920×1080 空 76px、
// 2560×1440 空 436px、4K 空 1156px（1536×864 與 1440×900 的欄高分別是 420、460，都在
// 舊上限之下所以看不出來，同一份程式在不同螢幕表現才會不一樣）。
// 放寬到 1000px：實測 1920×1080、1920×1200、2560×1440、3440×1440 的留白全部歸零
// （這幾個欄高分別是 636／756／996／996，都在新上限之下）。1000px 也正好是原圖的寬度
// （53 張城堡圖的中位數 984），所以不會有明顯的放大失真。
// 不直接拿掉上限是因為 3840×2160 的欄高有 1716px，無上限時圖片會被拉到 1374px、需要約
// 1476px 寬的來源才不糊；何況 4K 螢幕多半開 150～200% 縮放，CSS 視窗其實是 1920 或 2560，
// 那兩個尺寸已經完全沒有留白。
export default function DetailImageBox({ src, alt, icon, stretch = false, priority = false }: Props) {
  return (
    <div
      className={`relative flex aspect-[4/3] max-h-[320px] min-h-0 w-full items-center justify-center bg-transparent sm:max-h-[380px] md:max-h-[460px] ${
        stretch ? "2xl:aspect-auto 2xl:h-full 2xl:max-h-[1000px]" : "2xl:max-h-[460px]"
      }`}
    >
      {src ? (
        <Lightbox
          alt={alt}
          triggerClassName="relative block h-full w-full"
          full={<Image src={src} alt={alt} fill className="object-contain" sizes="100vw" />}
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-contain object-center"
            sizes="(min-width: 1024px) 60vw, 100vw"
            priority={priority}
          />
        </Lightbox>
      ) : (
        <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
      )}
    </div>
  );
}
