// Day 1 範例：測一個純函式（給輸入 → 檢查輸出）
//
// describe：把相關的測試包成一組，報告裡會顯示成一個區塊
// test（或 it）：一個測試案例，第一個參數是「用一句話描述預期行為」
// expect(實際值).toXxx(預期值)：斷言，不符合就讓測試失敗
//
// 註：describe / test / expect 是 Jest 注入的全域函式，不用 import。

import { splitArticleSections } from "@/lib/articleSections";

describe("splitArticleSections", () => {
  // ── 1. 最典型的情況（happy path）────────────────────────
  test("依「## 」二級標題切成多段，標題之前的內容放進 intro", () => {
    const markdown = [
      "# 吳哥窟",
      "",
      "高棉帝國的國寺。",
      "## 一、起源",
      "十二世紀興建。",
      "## 二、建築",
      "砂岩構造。",
    ].join("\n");

    const result = splitArticleSections(markdown);

    // toBe：用 === 比較，適合字串、數字、布林這類「原始值」
    expect(result.intro).toBe("# 吳哥窟\n\n高棉帝國的國寺。");

    // toHaveLength：檢查陣列或字串長度
    expect(result.sections).toHaveLength(2);

    // toEqual：「深度比較」，物件、陣列要用這個（用 toBe 比物件一定失敗，因為不是同一個參考）
    expect(result.sections).toEqual([
      { heading: "一、起源", body: "十二世紀興建。" },
      { heading: "二、建築", body: "砂岩構造。" },
    ]);
  });

  // ── 2. 邊界情況（edge cases）：測試真正有價值的地方 ─────
  test("沒有任何二級標題時，全部內容都是 intro", () => {
    const result = splitArticleSections("# 標題\n\n只有一段。");

    expect(result.intro).toBe("# 標題\n\n只有一段。");
    expect(result.sections).toEqual([]);
  });

  test("空字串不會出錯，回傳空的 intro 與 sections", () => {
    expect(splitArticleSections("")).toEqual({ intro: "", sections: [] });
  });

  test("三級標題「### 」不會被當成分段點", () => {
    const result = splitArticleSections("## 一、起源\n### 小節\n內容");

    expect(result.sections).toHaveLength(1);
    // toContain：字串包含某段文字、或陣列包含某個元素
    expect(result.sections[0].body).toContain("### 小節");
  });

  test("最後一個標題底下沒有內文時，body 是空字串", () => {
    const result = splitArticleSections("## 結語");

    expect(result.sections).toEqual([{ heading: "結語", body: "" }]);
  });
});
