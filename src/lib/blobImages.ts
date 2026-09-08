import { list } from "@vercel/blob";
import { unstable_cache } from "next/cache";

const PREFIX = "civs/";

// 圖片全部集中放在 Blob 的 civs/ 前綴下，跟本機時代 public/images/civs/ 的資料夾結構
// 一一對應（civs/icons/xxx.webp、civs/castle_prototype/xxx-1.webp 這樣）。
//
// 回傳 { pathname: url } 的純物件，不是 Map——unstable_cache 的回傳值要能序列化成 JSON
// 存進 Next 的 Data Cache，Map 做不到。tag "civ-images" 讓 /api/upload 存檔成功後可以用
// revalidateTag 立刻讓新圖生效。
//
// 刻意不設 revalidate（等同 revalidate: false，官方文件寫的是「不主動過期，一直快取到
// 明確呼叫 revalidateTag／revalidatePath 為止」）——這份索引唯一會變的時機就是後台上傳
// 圖片，而那個情境已經用 revalidateTag(..., { expire: 0 }) 立即讓快取失效了，被動的
// 定時過期完全是多餘的安全網，卻會讓每次瀏覽都可能重新觸發 list()。Vercel Blob 的
// list() 算「進階操作」，免費方案的額度不高，之前設 60 秒時曾經在短時間內把額度用完、
// 整個 store 被 Vercel 停權（要嘛等下個月額度重置，要嘛升級付費方案才能解除，這是
// Vercel 帳號層級的鎖，程式碼改不動）。改成只在真的有新圖時才失效，平常瀏覽不會再
// 額外消耗這個額度。
//
// 網址後面刻意帶上 ?v=<etag>：upload/route.ts 用 allowOverwrite 覆寫圖片時，pathname／URL
// 本身不會變（沿用同一個 slug 檔名），但 Vercel Blob 預設把每個網址在 CDN／瀏覽器端快取
// 一個月（cacheControlMaxAge 預設值）。網址沒變，快取就不會自動更新，結果是「明明後台已經
// 換成新圖，前台看到的還是上一次上傳的舊圖」。etag 是內容的指紋，內容一變 etag 就變，
// 把它接在網址後面能讓瀏覽器／CDN／next/image 的圖片最佳化快取都把它當成不同資源，
// 自然重新抓最新內容，不用把 cacheControlMaxAge 整個調低犧牲快取效益。
export const getBlobImageIndex = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const index: Record<string, string> = {};
    let cursor: string | undefined;
    do {
      const res = await list({ prefix: PREFIX, cursor, limit: 1000 });
      for (const b of res.blobs) index[b.pathname] = `${b.url}?v=${b.etag}`;
      cursor = res.cursor;
    } while (cursor);
    return index;
  },
  ["civ-image-index"],
  { tags: ["civ-images"] },
);
