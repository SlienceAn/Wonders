//  1. 部分比對
function createUser(name: string) {
    return {
        id: Math.floor(Math.random() * 1000), //亂數
        name,
        createdAt: new Date(), //現在時間
    }
}
describe("部分比對", () => {
    test("id 是亂數，createdAt 是現在時間，每次執行都不一樣", () => {
        // 解法：expect.any(型別) 代表「這個欄位是這種型別就好，值是多少不管」
        expect(createUser("Pig")).toEqual({
            id: expect.any(Number),
            name: "Pig",
            createdAt: expect.any(Date)
        })
    })
    test("用 expect.any：name 是 Amy，id 是數字，createdAt 是日期", () => {
        expect(createUser("Amy")).toEqual({
            id: expect.any(Number),
            name: expect.any(String),
            createdAt: expect.any(Date)
        })
    })
    test("用 expect.objectContaining：只檢查 name 是 Bob，其他欄位不管", () => {
        expect(createUser("Bob")).toEqual(expect.objectContaining({ name: "Bob" }))
    });
})
// 2.toEqual 和 toStrictEqual
function updateNickname(user: { name: string, nickname?: string }, nickname?: string) {
    return { ...user, nickname }
}
describe("toEqual 和 toStrictEqual", () => {
    test("toEqual", () => {
        expect(updateNickname({ name: 'FFF' })).toEqual({ name: 'FFF' }) // 會過
    })
    // 物件要送給 API、存進資料庫，「欄位有沒有」會影響結果時：用 toStrictEqual
    test("toStrictEqual", () => {
        expect(updateNickname({ name: 'FFF' })).toStrictEqual({ name: 'FFF', nickname: undefined })
    })
})
// 3.Once 串接，讓假函式每次回傳不同結果
async function fetchWithRetry(request: () => Promise<String>, maxTime: 3) {
    for (let i = 1; i <= maxTime; i++) {
        try {
            return await request()
        } catch (err) {
            if (i === maxTime) throw err
        }
    }
}
describe("Once 串接，讓假函式每次回傳不同結果", () => {
    test("第 1 次失敗、第 2 次成功：回傳資料，總共呼叫 2 次", async () => {
        const request = jest.fn()
            .mockRejectedValueOnce("斷線")
            .mockResolvedValue("資料")
        const result = await fetchWithRetry(request, 3)
        expect(result).toBe("資料")
        expect(request).toHaveBeenCalledTimes(2)
    })
    test("3 次都失敗：丟出錯誤，總共呼叫 3 次", async () => {
        const request = jest.fn().mockRejectedValue(new Error("斷線"))
        await expect(() => fetchWithRetry(request, 3)).rejects.toThrow("斷線")
        expect(request).toHaveBeenCalledTimes(3)
    })
})