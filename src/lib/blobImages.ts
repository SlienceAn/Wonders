import { list } from "@vercel/blob";
import { unstable_cache } from "next/cache";

const PREFIX = "civs/";

// 圖片全部集中放在 Blob 的 civs/ 前綴下，跟本機時代 public/images/civs/ 的資料夾結構
// 一一對應（civs/icons/xxx.webp、civs/castle_prototype/xxx-1.webp 這樣）。
//
// 回傳 { pathname: url } 的純物件，不是 Map——unstable_cache 的回傳值要能序列化成 JSON
// 存進 Next 的 Data Cache，Map 做不到。tag "civ-images" 讓 /api/upload 存檔成功後可以用
// revalidateTag 立刻讓新圖生效，不用等 revalidate 的 60 秒視窗。
export const getBlobImageIndex = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const index: Record<string, string> = {};
    let cursor: string | undefined;
    do {
      const res = await list({ prefix: PREFIX, cursor, limit: 1000 });
      for (const b of res.blobs) index[b.pathname] = b.url;
      cursor = res.cursor;
    } while (cursor);
    return index;
  },
  ["civ-image-index"],
  { tags: ["civ-images"], revalidate: 60 },
);
