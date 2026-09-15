import Image from "next/image";

// 換文明是整頁換路由，舊圖片會直接被砍掉重建，新圖片要等瀏覽器重新跟伺服器要——這段空檔
// 搭配 DetailImageBox 的透明底，就是使用者感覺到的「閃一下」。這裡在目前頁面就先用
// <Image priority fill> 把上一個／下一個文明的城堡圖塞進瀏覽器快取（priority 會讓
// next/image 自動插入 <link rel="preload">），sizes 要跟 DetailImageBox 那張完全一致，
// 瀏覽器選中的 srcset 候選才會是同一個網址，真的切過去時才吃得到快取。
// 不需要顯示、不需要互動，用 1px 的隱藏容器承載即可。
export default function PreloadAdjacentCastle({
  prevSrc,
  nextSrc,
}: {
  prevSrc: string | null;
  nextSrc: string | null;
}) {
  return (
    <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" aria-hidden>
      {prevSrc && (
        <div className="relative h-px w-px">
          <Image src={prevSrc} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" priority />
        </div>
      )}
      {nextSrc && (
        <div className="relative h-px w-px">
          <Image src={nextSrc} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" priority />
        </div>
      )}
    </div>
  );
}
