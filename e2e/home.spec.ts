import { test, expect } from '@playwright/test'
// 整的使用者流程：新增 → 完成 → 篩選 → 清除 
test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc")
})

test("manages todos from creation to clearing completed ones", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?")
    const todos = page.getByTestId("todo-items")
    const count = page.getByTestId("todi-count")

    // 1.Add three items
    for (const text of ["痛苦", "憂鬱", "憤怒"]) {
        await input.fill(text)
        await input.press("Enter")
    }
    await expect(todos).toHaveCount(3)
    await expect(count).toHaveText("3 items left")
})