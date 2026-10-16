describe("Jest Basic", () => {
    test("Number", () => {
        const value = 2 + 3
        expect(value).toBeLessThan(6)
    })
    test("object assignment", () => {
        const obj: any = { one: '1' }
        obj['two'] = '2'
        expect(obj).toEqual({ one: '1', two: '2' })
    })
})

function add(a: number, b: number) {
    return a + b
}
test("1+2=3", () => {
    expect(add(1, 2)).toBe(3)
})

describe("add TTTTTEEEESSSSTT", () => {
    test("1+2=3", () => {
        expect(add(1, 2)).toBe(3)
    })
})

function double(list: number[]) {
    return list.map(n => n + n)
}

describe("Test Array output !!!", () => {
    test("2222", () => {
        expect(double([2, 3, 4])).toEqual([4, 6, 8])
    })
})

// toThrow：檢查函式會丟出錯誤
// - 要包成 () => fn()，讓 Jest 自己呼叫並接住錯誤；直接寫 expect(fn()) 會在 expect 拿到前就爆掉
// - toThrow("文字") 是「包含」比對，不是完全相等，連空格都要對上
// - 也可以只寫關鍵字 toThrow("除以")、用正規表達式 toThrow(/除以\s?0/)、或不給參數 toThrow() 只檢查有丟錯
// - 失敗訊息看兩個 > 箭頭：上面是錯誤在哪裡丟出，下面是哪個測試失敗
function divide(a: number, b: number) {
    if (b === 0) throw new Error("不能除以0")
    return a / b
}
describe("divide", () => {
    test("正常相除", () => {
        expect(divide(10, 2)).toBe(5)
    })

    test("除以0會報錯", () => {
        expect(() => divide(10, 0)).toThrow("不能除以0")
    })
})

// test.each：同一個測試邏輯，用多組資料各跑一次
// - 每一列 [輸入, 預期] 就是一個獨立的測試
// - 名稱裡的 %i（整數）、%s（字串）會依序換成每列的值
function isAdult(age: number) {
    return age >= 18
}

test.each([
    [21, true],
    [14, false],
    [44, true]]
)("isAdult(%i) 應該是 %s", (age, expected) => {
    expect(isAdult(age)).toBe(expected)
})

// 非同步測試：測回傳 Promise 的函式（打 API、讀檔、計時器等）
// - 測試函式前面加 async，呼叫時加 await 等結果回來
// - 成功的情況：await 拿到值，再用 expect 檢查
// - 失敗的情況：await expect(promise).rejects.toThrow("訊息")
// - 忘了 await，測試會在結果回來前就結束，變成「假通過」
// - rejects / resolves 前面一定要 await
function fetUser(id: number): Promise<{ id: number, name: string }> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (id <= 0) reject(new Error("ID 不合法"))
            else resolve({ id, name: "Alice" })
        }, 10)
    })
}
describe("fetUser", () => {
    test("成功拿到使用者", async () => {
        const user = await fetUser(1)
        expect(user).toEqual({ id: 1, name: "Alice" })
    })
    test("id不合法失敗", async () => {
        await expect(fetUser(0)).rejects.toThrow('ID 不合法')
    })
})

// jest.fn()：做一個假函式，它什麼都不做，但會記錄每次被呼叫的情況
// - 用來取代測試時不能真的執行的東西（寄信、打 API、寫資料庫）
// - toHaveBeenCalled()：有被呼叫過
// - toHaveBeenCalledTimes(n)：被呼叫了幾次
// - toHaveBeenCalledWith(參數)：曾經用這些參數被呼叫過
// - toHaveBeenLastCalledWith(參數)：最後一次呼叫用的參數
function notifyAll(users: string[], send: (name: string) => void) {
    users.forEach((u) => send(u))
}

describe("fn涵式測試", () => {
    test("每個使用者都會收到通知", () => {
        const send = jest.fn()
        notifyAll(["AAA", "BBB", "CCC", "DDD"], send)
        expect(send).toHaveBeenCalledTimes(4)
        expect(send).toHaveBeenCalledWith("AAA")
        expect(send).toHaveBeenLastCalledWith("DDD")
    })
})

// 情境：結帳時送出分析事件（Google Analytics、Mixpanel 之類）
// - 新技巧 expect.objectContaining：只檢查物件裡「指定的欄位」，其他欄位不管
// - 適合物件裡有時間、亂數這種每次都不同、沒辦法寫死的值
type Analytics = {
    track: (event: string, data: Record<string, unknown>) => void
}
function checkout(cart: { id: string, price: number }[], analytics: Analytics) {
    const total = cart.reduce((sum, item) => sum + item.price, 0)
    analytics.track("checkout", { total, count: cart.length, time: Date.now() })
    return total
}

describe("fn涵式測試2", () => {
    test("結帳時送出 checkout 事件，帶正確的金額和數量", () => {
        const analytics = { track: jest.fn() }
        checkout([{ id: "a", price: 134 }, { id: "b", price: 564 }, { id: "c", price: 781 }], analytics)
        expect(analytics.track).toHaveBeenCalledWith(
            "checkout",
            expect.objectContaining({ total: 1479, count: 3 }) //objectContaining 讓你只檢查在意的 total 和 count。
        )
    })
})
// 情境：載入資料時有快取，同一個 key 第二次不應該再真的去載入
// - 新技巧 jest.fn(實作)：替身也可以有真的行為，同時還是會記錄呼叫
// - 測「次數少」跟測「次數對」一樣重要，多打一次 API 就是浪費錢和時間
function createCachedLoader(loader: (key: string) => string) {
    const cache = new Map<string, string>()
    return (key: string) => {
        if (!cache.has(key)) cache.set(key, loader(key))
        return cache.get(key)!
    }
}
describe("fn涵式測試3", () => {
    test("同一個 key 只會真的載入一次", () => {
        const loader = jest.fn((key: string) => `資料-${key}`)
        const load = createCachedLoader(loader)
        expect(load("a")).toBe("資料-a")
        expect(load("a")).toBe("資料-a")
        expect(load("a")).toBe("資料-a")
        expect(load("a")).toBe("資料-a")
        expect(load("c")).toBe("資料-c")
        expect(loader).toHaveBeenCalledTimes(2)
        expect(loader.mock.calls).toEqual([["a"], ["c"]])
    })
})
// 情境：搜尋框輸入時，使用者停止打字 300ms 後才真的搜尋（debounce）
// - 新技巧 jest.useFakeTimers()：讓 setTimeout 不用真的等，用 advanceTimersByTime 快轉時間
// - 用完記得 jest.useRealTimers() 還原，不然會影響其他測試
// - 用 beforeEach / afterEach 包起來，測完換回真實時間，才不會影響其他測試
function debounce(fn: (text: string) => void, ms: number) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    return (text: string) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(text), ms);
    };
}
describe("fn涵式測試4", () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    test("連續輸入只會在停下來 300ms 後搜尋一次", () => {
        const search = jest.fn()
        const onInput = debounce(search, 300)
        onInput("a")
        onInput("ab")
        onInput("abc")

        expect(search).not.toHaveBeenCalled() //還在打字，不搜尋
        jest.advanceTimersByTime(299)
        expect(search).not.toHaveBeenCalled() //差1ms，不搜尋
        jest.advanceTimersByTime(1)

        expect(search).toHaveBeenCalledTimes(1)
        expect(search).toHaveBeenCalledWith("abc")
    })
})
// 情境：下單時先存資料庫，成功後才寄確認信
// - 把多個依賴包成一個物件傳進去，每個都換成 jest.fn()
// - 重點測「第一步失敗時，第二步不能執行」，不然會寄出一封沒有訂單的確認信
type Deps = {
    saveOrder: (item: string) => Promise<{ orderId: number }>
    sendEmail: (to: string, orderId: number) => Promise<void>
}
async function placeOrder(item: string, email: string, deps: Deps) {
    const { orderId } = await deps.saveOrder(item)
    await deps.sendEmail(email, orderId)
    return orderId
}

describe("fn涵式測試6", () => {
    test("存檔成功後，用訂單編號寄確認信", async () => {
        const deps = {
            saveOrder: jest.fn().mockResolvedValue({ orderId: 567 }),
            sendEmail: jest.fn().mockResolvedValue(undefined)
        }
        expect(await placeOrder("咖啡", "a@b.com", deps)).toBe(567)
        expect(deps.sendEmail).toHaveBeenCalledWith("a@b.com", 567);
    })
    test("存檔失敗時不寄信", async () => {
        const deps = {
            saveOrder: jest.fn().mockRejectedValue(new Error("資料庫掛了")),
            sendEmail: jest.fn()
        }
        await expect(placeOrder("ffff", "ferfer", deps)).rejects.toThrow("資料庫掛了")
        expect(deps.sendEmail).not.toHaveBeenCalled()
    })
})
// beforeEach：在同一個 describe 裡，每個測試執行前都先跑一次
// - 用來準備乾淨的初始狀態，讓每個測試互不影響
// - 共用同一個物件時，前一個測試改的東西會汙染下一個
// - 相關的還有 afterEach（每個測試後）、beforeAll / afterAll（整組只跑一次）
class Cart {
    items: string[] = [];
    add(item: string) {
        this.items.push(item);
    }
}
describe("Cart", () => {
    let cart: Cart
    beforeEach(() => {
        cart = new Cart()
    })

    test("加一個商品", () => {
        cart.add("貧果")
        expect(cart.items).toHaveLength(1)
    })
    test("一開始是空的", () => {
        expect(cart.items).toEqual([])
    })
})

