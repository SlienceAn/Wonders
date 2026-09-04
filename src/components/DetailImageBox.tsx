import Image from "next/image";
import Lightbox from "@/components/Lightbox";

type Props = {
  src: string | null;
  alt: string;
  icon: string;
  /** 奇觀歷史頁需要撐滿欄位高度當主視覺；遊戲資訊頁內容較短，維持固定比例就好，不撐滿高度留下空白 */
  stretch?: boolean;
};

// 詳細頁單張圖片顯示框：奇觀歷史頁放奇觀圖，遊戲資訊頁放城堡圖，各自只顯示一張圖，
// 不再需要 WonderCastleViewer 原本的奇觀／城堡切換分頁邏輯。
// 圖片可點擊放大成全螢幕燈箱檢視細節（共用 Lightbox 元件）。
export default function DetailImageBox({ src, alt, icon, stretch = false }: Props) {
  return (
    <div
      className={`relative flex aspect-[4/3] max-h-[320px] min-h-0 w-full items-center justify-center bg-transparent sm:max-h-[380px] md:max-h-[460px] ${
        stretch ? "2xl:aspect-auto 2xl:h-full 2xl:max-h-[560px]" : "2xl:max-h-[460px]"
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
            priority
          />
        </Lightbox>
      ) : (
        <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
      )}
    </div>
  );
}
