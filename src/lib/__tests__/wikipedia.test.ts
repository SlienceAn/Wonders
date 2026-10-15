import { fetchWikiArticle } from '@/lib/wikipedia'

test("網路錯誤時回傳 null", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("斷線"))
    const result = await fetchWikiArticle("萬里長城")
    expect(result).toBeNull()
})
test("維基回傳錯誤時回傳 null", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue({ ok: false } as Response)
    const result = await fetchWikiArticle("萬里長城")
    expect(result).toBeNull()
})