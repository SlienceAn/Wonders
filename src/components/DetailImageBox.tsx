import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
  icon: string;
};

// 詳細頁單張圖片顯示框：奇觀歷史頁放奇觀圖，遊戲資訊頁放城堡圖，各自只顯示一張圖，
// 不再需要 WonderCastleViewer 原本的奇觀／城堡切換分頁邏輯
export default function DetailImageBox({ src, alt, icon }: Props) {
  return (
    <div className="relative flex aspect-[4/3] max-h-[280px] min-h-0 w-full items-center justify-center bg-transparent sm:max-h-[340px] md:max-h-[420px] 2xl:aspect-auto 2xl:h-full 2xl:max-h-[480px]">
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-contain object-top"
          sizes="(min-width: 1024px) 60vw, 100vw"
          priority
        />
      ) : (
        <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
      )}
    </div>
  );
}
