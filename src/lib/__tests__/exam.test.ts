// ============================================================
// Jest 實作考題
// 用法：把這個檔案放到 src/lib/__tests__/exam.test.ts
//      把每個 test.todo("...") 改成 test("...", () => { ... }) 並寫出測試
//      跑 pnpm test exam，目標是全部 PASS、0 todo
// 規則：只能寫測試，不能改上面的函式
// ===========================================================
// 1.
function getDiscountPrice(price: number, isMember: boolean) {
    return isMember ? price * 0.9 : price
}
function splitTags(text: string) {
    return text.split(",").map(t => t.trim()).filter(Boolean)
}
describe("jest exam 1", () => {
    // test.todo("會員打 9 折：getDiscountPrice(100, true) 是 90")
    test("會員打 9 折：getDiscountPrice(100, true) 是 90", () => {
        expect(getDiscountPrice(100, true)).toBe(90)
    })
    // test.todo("非會員原價：getDiscountPrice(100, false) 是 100");
    test("非會員原價：getDiscountPrice(100, false) 是 100", () => {
        expect(getDiscountPrice(100, false)).toBe(100)
    })
    // test.todo('splitTags("a, b ,c") 回傳 ["a", "b", "c"]')
    test('splitTags("a , b  , c ") 回傳 ["a", "b", "c"]', () => {
        expect(splitTags("a , b  , c ")).toEqual(["a", "b", "c"])
    })
    // test.todo('splitTags("a,,b,") 會過濾掉空字串');
    test('splitTags("a,,b,") 會過濾掉空字串', () => {
        expect(splitTags("a,,b,")).toEqual(["a", "b"])
    })
})

// 2.
function getGrade(score: number) {
    if (score >= 90) return "A"
    if (score >= 80) return "B"
    if (score >= 60) return "C"
    return "F"
}
function withdraw(balance: number, amunot: number,) {
    return balance - amunot
}
describe("jest exam 2", () => {
    test.todo("第 2 題：用 test.each 測 getGrade 的所有邊界值")
    test.each([
        [90, "A"],
        [89, "B"],
        [60, "C"],
        [59, "F"],
        [80, "B"],
        [79, "C"]
    ])("getGrade(%i) 應該是 %s", (score, expected) => {
        expect(getGrade(score)).toBe(expected)
    })
    //參數多的時候，改用物件寫法
    test.each([
        { balance: 100, amount: 30, expected: 70 },
        { balance: 100, amount: 100, expected: 0 },
        { balance: 50, amount: 1, expected: 49 },
    ])("餘額 $balance 提款 $amount，剩下 $expected", ({ balance, amount, expected }) => {
        expect(withdraw(balance, amount)).toBe(expected)
    })
})

// 3.
function withdraw_(balance: number, amount: number) {
    if (amount <= 0) throw new Error("金額必須大於0")
    if (amount > balance) throw new Error("餘額不足")
    return balance - amount
}
describe("jest exam 3", () => {
    test.todo("正常提款回傳金額")
    test("正常提款回傳金額", () => {
        expect(withdraw_(120, 60)).toBe(60)
    })
    test.todo("金額為 0 或負數時丟出「金額必須大於 0」")
    test("金額為 0 或負數時丟出「金額必須大於 0」", () => {
        //要包一層箭頭函式，把「要執行的動作」交給 Jest，讓它自己呼叫、自己接住錯誤
        expect(() => withdraw_(456, 0)).toThrow("金額必須大於0")
        expect(() => withdraw_(432, -233)).toThrow("金額必須大於0")
    })
    test.todo("提款超過餘額時丟出「餘額不足」")
    test("提款超過餘額時丟出「餘額不足」", () => {
        expect(() => withdraw_(233, 678)).toThrow("餘額不足")
    })
})

// 4.非同步
function login(account: string, password: string): Promise<{ token: string }> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (account === "admin" && password === "1234") resolve({ token: "abc" })
            else reject(new Error("帳號或密碼錯誤"))
        }, 10)
    })
}
describe("jest exam 4", () => {
    test.todo("帳密正確時回傳 { token: 'abc' }")
    test("帳密正確時回傳 { token: 'abc' }", async () => {
        await expect(login("admin", "1234")).resolves.toEqual({ token: "abc" })
    })
    test.todo("帳密錯誤時丟出「帳號或密碼錯誤」")
    test("帳密錯誤時丟出「帳號或密碼錯誤」", async () => {
        await expect(login("admin", "123")).rejects.toThrow("帳號或密碼錯誤")
        await expect(login("aaaa", "cccc")).rejects.toThrow("帳號或密碼錯誤")
    })
})

// 5.替身函式
function processOrders(orders: { id: number, paid: boolean }[], ship: (id: number) => void) {
    orders.filter(o => o.paid).forEach(O => ship(O.id))
}
describe("jest exam 5", () => {
    test.todo("只有已付款的訂單會出貨：ship 被呼叫的次數和參數都要檢查")
    test("只有已付款的訂單會出貨：ship 被呼叫的次數和參數都要檢查", () => {
        const ship = jest.fn()
        processOrders([{ id: 1, paid: true }, { id: 2, paid: false }], ship)
        expect(ship).toHaveBeenCalledTimes(1)
        expect(ship.mock.calls).toEqual([[1]])
    })
    test.todo("沒有已付款的訂單時，ship 完全不會被呼叫")
    test("沒有已付款的訂單時，ship 完全不會被呼叫", () => {
        const ship = jest.fn()
        // 執行：傳入「全部都沒付款」的訂單
        processOrders([{ id: 1, paid: false }, { id: 2, paid: false }, { id: 3, paid: false }], ship)
        expect(ship).not.toHaveBeenCalled()
    })
})

// 6.模擬API
async function getWeatherText(fetchTemp: (city: string) => Promise<number>, city: string) {
    try {
        const temp = await fetchTemp(city)
        if (temp >= 30) return `${city} 很熱 (${temp}°C)`
        return `${city} ${temp}°C`
    } catch {
        return "無法取得天氣"
    }
}
describe("jest exam 6", () => {
    test.todo("溫度 >= 30 時顯示「很熱」，並確認 fetchTemp 收到正確的城市名稱")
    test("溫度 >= 30 時顯示「很熱」，並確認 fetchTemp 收到正確的城市名稱", async () => {
        const fakeFetch = jest.fn().mockResolvedValue(32)
        const text = await getWeatherText(fakeFetch, "葉綠溫")
        expect(text).toBe("葉綠溫 很熱 (32°C)")
        expect(fakeFetch).toHaveBeenCalledWith("葉綠溫")
    })
    test.todo("溫度 < 30 時只顯示溫度")
    test("溫度 < 30 時只顯示溫度", async () => {
        const fakeFetch = jest.fn().mockResolvedValue(23)
        const text = await getWeatherText(fakeFetch, "台北")
        expect(text).toBe("台北 23°C")
    })
    test.todo("API 失敗時顯示「無法取得天氣」")
    test("API 失敗時顯示「無法取得天氣」", async () => {
        const fakeFetch = jest.fn().mockRejectedValue(new Error("無法取得天氣"))
        const text = await getWeatherText(fakeFetch, "台東")
        expect(text).toBe("無法取得天氣")
    })
})

// 7.每次回傳不同結果
async function pollUntilReady(check: () => Promise<boolean>, maxTimes: number) {
    for (let i = 1; i <= maxTimes; i++) {
        if (await check()) return i;
    }
    return -1;
}
describe("jest exam 7", () => {
    test.todo("前兩次 false、第三次 true：回傳 3，check 被呼叫 3 次");
    test("前兩次 false、第三次 true：回傳 3，check 被呼叫 3 次", async () => {
        const check = jest.fn()
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(true)
        const result = await pollUntilReady(check, 6)
        expect(result).toBe(3)
        expect(check).toHaveBeenCalledTimes(3)
    })
    test.todo("一直都是 false：回傳 -1，check 被呼叫 maxTimes 次");
    test("一直都是 false：回傳 -1，check 被呼叫 maxTimes 次", async () => {
        const check = jest.fn().mockResolvedValue(false)
        const result = await pollUntilReady(check, 9)
        expect(result).toBe(-1)
        expect(check).toHaveBeenCalledTimes(9)
    })
})

// 8.假時間(hard)
function startCountdown(seconds: number, onTick: (left: number) => void, onDone: () => void) {
    let left = seconds;
    const timer = setInterval(() => {
        left--;
        onTick(left);
        if (left === 0) {
            clearInterval(timer);
            onDone();
        }
    }, 1000);
}
describe("jest exam 8", () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())
    test.todo("3 秒倒數：過 2 秒時 onTick 被叫 2 次、onDone 還沒被叫")
    test("3 秒倒數：過 2 秒時 onTick 被叫 2 次、onDone 還沒被叫", () => {
        // 2個替身
        const onTick = jest.fn()
        const onDone = jest.fn()
        startCountdown(3, onTick, onDone)
        jest.advanceTimersByTime(2000)
        expect(onTick).toHaveBeenCalledTimes(2)
        expect(onDone).not.toHaveBeenCalled()
    })
    test.todo("3 秒倒數：過 3 秒後 onDone 被叫 1 次，onTick 依序收到 2、1、0");
    test("3 秒倒數：過 3 秒後 onDone 被叫 1 次，onTick 依序收到 2、1、0", () => {
        // 2個替身
        const onTick = jest.fn()
        const onDone = jest.fn()
        startCountdown(3, onTick, onDone)
        jest.advanceTimersByTime(3000)

        expect(onDone).toHaveBeenCalledTimes(1)
        expect(onTick.mock.calls).toEqual([[2], [1], [0]])
    })
})

// 9.beforEach
class TodoList {
    items: { text: string, done: boolean }[] = []
    add(text: string) {
        this.items.push({ text, done: false })
    }
    toggle(index: number) {
        this.items[index].done = !this.items[index].done;
    }
    get remaining() {
        return this.items.filter((i) => !i.done).length;
    }
}
describe("jest exam 9", () => {
    // 用 beforeEach 讓每個測試拿到新的 TodoList，而且「已經先加好 2 筆」
    let list: TodoList
    beforeEach(() => {
        list = new TodoList()
        list.add("1")
        list.add("2")
    })
    test.todo("一開始有 2 筆未完成")
    test("一開始有 2 筆未完成", () => {
        expect(list.remaining).toBe(2)
    })
    test.todo("toggle 第 1 筆後，remaining 變成 1")
    test("toggle 第 1 筆後，remaining 變成 1", () => {
        list.toggle(0)
        expect(list.remaining).toBe(1)
    })
    test.todo("再加一筆後，remaining 是 3（證明不受上一個測試影響）")
    test("再加一筆後，remaining 是 3（證明不受上一個測試影響）", () => {
        list.add("3")
        expect(list.remaining).toBe(3)
    })
})

// 10.綜合(1~9)
type RegisterDeps = {
    findUser: (email: string) => Promise<{ id: number } | null>;
    createUser: (email: string) => Promise<{ id: number }>;
    sendWelcome: (id: number) => Promise<void>;
}
async function register(email: string, deps: RegisterDeps) {
    if (!email.includes("@")) throw new Error("信箱格式錯誤")
    const exists = await deps.findUser(email)
    if (exists) throw new Error("帳號已存在")
    const user = await deps.createUser(email)
    await deps.sendWelcome(user.id)
    return user.id
}

describe("jest exam 10 (註冊流程)", () => {
    let deps: RegisterDeps
    beforeEach(() => {
        deps = {
            findUser: jest.fn().mockResolvedValue(null),
            createUser: jest.fn().mockResolvedValue({ id: 7 }),
            sendWelcome: jest.fn().mockResolvedValue(undefined)
        }
    })
    test.todo("成功註冊：用 createUser 回傳的 id 寄歡迎信，並回傳 id")
    test("成功註冊：用 createUser 回傳的 id 寄歡迎信，並回傳 id", async () => {
        const id = await register("BFF@gmail.com", deps)
        expect(id).toBe(7)
        expect(deps.sendWelcome).toHaveBeenCalledWith(7)
    })
    test.todo("Email 格式錯誤：三個依賴都不會被呼叫")
    test("Email 格式錯誤：三個依賴都不會被呼叫", async () => {
        await expect(register("ffff", deps)).rejects.toThrow("信箱格式錯誤")
        expect(deps.findUser).not.toHaveBeenCalled()
        expect(deps.createUser).not.toHaveBeenCalled()
        expect(deps.sendWelcome).not.toHaveBeenCalled()
    })
    test.todo("帳號已存在：不會 createUser，也不會寄信")
    test("帳號已存在：不會 createUser，也不會寄信", async () => {
        deps.findUser = jest.fn().mockResolvedValue({ id: 1 })
        await expect(register("BFF@gmail.com", deps)).rejects.toThrow("帳號已存在")
        expect(deps.createUser).not.toHaveBeenCalled()
        expect(deps.sendWelcome).not.toHaveBeenCalled()
    })
    test.todo("createUser 失敗：錯誤往外丟，不會寄信")
    test("createUser 失敗：錯誤往外丟，不會寄信", async () => {
        deps.createUser = jest.fn().mockRejectedValue(new Error("DB掛了"))
        await expect(register("BFF@gmail.com", deps)).rejects.toThrow("DB掛了")
        expect(deps.findUser).toHaveBeenCalledWith("BFF@gmail.com")
        expect(deps.sendWelcome).not.toHaveBeenCalled()
    })
})