// Day 1 練習：換你寫！
//
// 目標函式：src/lib/civFormValues.ts 的 normalizeWonderFormValues()
// 它把可能是 undefined 的奇觀資料，轉成表單一定綁得到的值（缺的欄位補空字串）。
//
// 做法：把下面的 test.todo(...) 改成 test("...", () => { ... })，寫好後跑 `pnpm test`。
// test.todo 會在報告裡顯示成「待辦」，不算失敗，可以一個一個慢慢完成。

import { normalizeWonderFormValues } from "@/lib/civFormValues";

describe("normalizeWonderFormValues", () => {
  test.todo("傳入 undefined 時，所有欄位都是空字串");

  test.todo("傳入完整的奇觀資料時，欄位值原封不動帶過來");

  test.todo("只有部分欄位有值時，缺的欄位補成空字串");

  // 加分題：normalizeCivFormValues() 裡，civBonuses 沒填時應該變成空陣列 []
  // 提示：Civ 型別有不少必填欄位，可以先做一個 baseCiv 物件，再用 { ...baseCiv, 某欄位: 值 } 改單一欄位
  test.todo("（加分）normalizeCivFormValues：civBonuses 沒填時是空陣列");
});
