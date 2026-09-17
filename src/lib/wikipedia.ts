// 城堡考究的「現實原型建築」內容即時打中文維基百科的 Action API 抓，不整篇存進 civs.ts——
// 條目一多，手動謄寫維護的 JSON 會越滾越大，而且維基條目更新了 civs.ts 也不會自動跟著換。
// 呼叫端（civs/[slug]/page.tsx）是靜態產生頁（generateStaticParams），這裡的 fetch 只在
// build time／ISR 重新驗證時打一次，不是每次讀者開頁面都現場打 API。

export type WikiArticle = {
  /** 一則一段，對應維基條目原本的分節（導言、歷史背景、建築形式⋯⋯），照原順序排列 */
  paragraphs: string[];
  /** 維基百科提供的縮圖網址，沒有圖時為 null */
  photoSrc: string | null;
};

export type WikiLang = "zh" | "en" | "hu";

// 條目最後常見的後設章節（參考資料、外部連結⋯⋯），不是介紹建築本身的內容，過濾掉；
// 每種語言各自一份，依 lang 選對應的清單
const SKIP_SECTIONS: Record<WikiLang, Set<string>> = {
  zh: new Set([
    "參見",
    "參考資料",
    "參考文獻",
    "註釋",
    "腳注",
    "外部連結",
    "延伸閱讀",
    "資料來源",
    "相關條目",
  ]),
  en: new Set([
    "See also",
    "References",
    "Citations",
    "Notes",
    "Footnotes",
    "External links",
    "Further reading",
    "Bibliography",
    "Sources",
  ]),
  hu: new Set([
    "Jegyzetek",
    "Források",
    "Hivatkozások",
    "Kapcsolódó szócikkek",
    "Lásd még",
    "További információk",
    "Külső hivatkozások",
    "Irodalom",
  ]),
};

// 維基文章的 extract（explaintext=1）長這樣：「導言\n\n\n== 標題 ==\n\n內文」，章節標題前後
// 用 2、3 個換行＋一或多個等號包住，用同一個 regex 切開就能同時吃到 == 跟 === 兩種層級。
function parseExtract(extract: string, lang: WikiLang): string[] {
  const parts = extract.split(/\n+=+\s*(.+?)\s*=+\n+/);
  const paragraphs: string[] = [];
  const skipSections = SKIP_SECTIONS[lang];

  const intro = parts[0]?.trim();
  if (intro) paragraphs.push(intro);

  for (let i = 1; i < parts.length; i += 2) {
    const heading = parts[i]?.trim();
    const body = parts[i + 1]?.trim();
    if (!body || (heading && skipSections.has(heading))) continue;
    paragraphs.push(body);
  }

  return paragraphs;
}

type WikiQueryResponse = {
  query?: {
    pages?: Record<
      string,
      {
        missing?: unknown;
        extract?: string;
        thumbnail?: { source?: string };
      }
    >;
  };
};

// 抓不到（條目改名、網路問題、維基暫時掛掉……）一律回傳 null，讓呼叫端退回「施工中」提示，
// 不要讓單一文明的資料問題把整個 build 打掛。
// lang 預設中文維基；有些建築中文維基沒有條目、只有其他語言版本（如保加利亞的巴巴維達城堡
// 只有英文、馬扎爾的沙爾瓦爾城堡只有匈牙利文），這種情況改查對應語言的維基，正文段落就會是
// 該語言的原文——這是資料本身的限制，不是自動翻譯成中文。
export async function fetchWikiArticle(
  title: string,
  lang: WikiLang = "zh",
): Promise<WikiArticle | null> {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "extracts|pageimages");
  url.searchParams.set("explaintext", "1");
  url.searchParams.set("piprop", "thumbnail");
  url.searchParams.set("pithumbsize", "500");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("titles", title);
  url.searchParams.set("format", "json");
  if (lang === "zh") {
    // 條目原始文字有些是簡體編輯過的，統一轉繁體輸出，跟站上其他內容一致
    url.searchParams.set("variant", "zh-tw");
  }

  try {
    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "WondersAoE2Site/1.0 (+https://github.com/SlienceAn/Wonders)",
      },
      // 內容穩定、不太會變，30 天重新驗證一次就好，不用每次部署都重打
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as WikiQueryResponse;
    const page = Object.values(data.query?.pages ?? {})[0];
    if (!page || page.missing !== undefined || typeof page.extract !== "string") {
      return null;
    }

    const paragraphs = parseExtract(page.extract, lang);
    if (paragraphs.length === 0) return null;

    return { paragraphs, photoSrc: page.thumbnail?.source ?? null };
  } catch {
    return null;
  }
}
