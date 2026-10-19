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
// 4.mockImplementation，讓假函式依參數決定回傳值
function calcTotal(items: { id: string; qty: number }[], getPrice: (id: string) => number,) {
    return items.reduce((sum, item) => sum + getPrice(item.id) * item.qty, 0);
}
describe("mockImplementation，讓假函式依參數決定回傳值", () => {
    test("蘋果 2 個、香蕉 1 個，總價 110", () => {
        const getPrice = jest.fn().mockImplementation((id: string) => {
            if (id === "apple") return 30
            if (id === "banana") return 50
            return 0
        })
        const total = calcTotal(
            [
                { id: "apple", qty: 2 },
                { id: "banana", qty: 1 },
            ],
            getPrice,
        );
        expect(total).toBe(110)
        expect(getPrice).toHaveBeenCalledWith("apple")
        expect(getPrice).toHaveBeenCalledWith("banana")
    })
    test("購物車是空的，總價 0，而且 getPrice 一次都沒被呼叫", () => {
        const getPrice = jest.fn()
        const total = calcTotal([], getPrice)
        expect(total).toBe(0)
        expect(getPrice).not.toHaveBeenCalled()
    })
})
// 5.fake timers 搭配 setInterval
function startCutDown(seconds: number, onTick: (left: number) => void, onDone: () => void) {
    let left = seconds
    const id = setInterval(() => {
        left -= 1
        onTick(left)
        if (left === 0) {
            clearInterval(id)
            onDone()
        }
    }, 1000)
    return () => clearInterval(id)
}
describe("fake timers 搭配 setInterval", () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())
    test("過 1 秒後，onTick 被呼叫，參數是 2", () => {
        const onTick = jest.fn()
        const onDone = jest.fn()
        startCutDown(3, onTick, onDone)
        jest.advanceTimersByTime(1000)
        expect(onTick).toHaveBeenCalledTimes(1)
        expect(onTick).toHaveBeenCalledWith(2)
    })
    test("過 3 秒後 onDone 被呼叫 1 次；再過 10 秒，onTick 總共還是只被呼叫 3 次", () => {
        const onTick = jest.fn()
        const onDone = jest.fn()
        startCutDown(3, onTick, onDone)
        jest.advanceTimersByTime(3000)
        expect(onDone).toHaveBeenCalledTimes(1)  // 倒數結束只會發生一次
        // advanceTimersByTime 是累加的：3 秒 + 10 秒 = 總共 13 秒
        jest.advanceTimersByTime(10000)
        // 3 秒時 clearInterval 已經把計時器關掉，之後不會再 tick
        // 這行在檢查「到 0 之後真的停下來了」；如果 clearInterval 被刪掉，這裡會變 13
        expect(onTick).toHaveBeenCalledTimes(3)
    })
    test("1 秒後取消倒數，再過 5 秒，onDone 都不會被呼叫", () => {
        const onTick = jest.fn()
        const onDone = jest.fn()
        const clear = startCutDown(3, onTick, onDone)

        jest.advanceTimersByTime(1000)
        clear()
        jest.advanceTimersByTime(5000)
        expect(onDone).not.toHaveBeenCalled()
        expect(onTick).toHaveBeenCalledTimes(1)
    })
})

// 6.axios api
// 原則：要測的程式用真的（getApi），它依賴的東西用假的（axios）
//
// 換掉的方式依「東西從哪來」決定：
//   參數傳進來的函式（callback）   → jest.fn()
//   全域函式（fetch、Math.random） → jest.spyOn(global, "fetch")
//   import 進來的套件（axios）     → jest.mock("axios")   ← 這次
import axios from "axios"
async function getApi() {
    try {
        const res = await axios.get("https://jsonplaceholder.typicode.com/posts/1")
        return res.data
    } catch {
        return null
    }
}
// jest.mock 會被 Jest 提到檔案最上面先執行（比 import 還早），
// 所以這個檔案裡所有的 axios（包括 getApi 裡面那個）都是假的：
//   - axios.get、axios.post... 全部變成 jest.fn()
//   - 不會真的連網路，網址寫什麼都沒差
//   - 只影響這個測試檔，其他檔案和真正的網站還是用真的 axios
jest.mock('axios')

// TypeScript 不知道 axios 已經被換掉，直接寫 axios.get.mockResolvedValue 會畫紅線
// jest.mocked() 只是告訴 TypeScript「這是 mock」，執行時沒有任何作用
const mockedAxios = jest.mocked(axios)
describe("Axios API Jest", () => {
    test("成功時回傳使用者資料", async () => {
        // mockResolvedValue 裡要模仿「真的 axios 回應」的樣子：
        //   外層 { data: ... } 是 axios 固定的外殼
        //   內層 { id, user } 才是真正的資料
        // 常見錯誤：寫成 mockResolvedValue({ id, user })，少了外殼，res.data 會變 undefined
        mockedAxios.get.mockResolvedValue({ data: { data: '1', user: 'RRR' } })
        // 呼叫的是「我的函式」getApi，不是直接呼叫 axios
        // （直接呼叫 axios.get 再檢查結果，只是在測 mock 本身，怎麼寫都會過）
        const user = await getApi()
        expect(user).toEqual({ data: '1', user: 'RRR' })
    })
    test("失敗時回傳null", async () => {
        // 真的 axios 失敗時丟的是 Error 物件，假的也要一樣，測試才可信
        mockedAxios.get.mockRejectedValue(new Error("Network error"))
        const user = await getApi()
        // 注意兩個 null 的意思不同：
        //   axios 丟出 Error → getApi 的 catch 接住 → getApi 回傳 null
        expect(user).toBeNull()
    })
})
// 7. Mocking Partials
// 目的：一個模組裡只換掉「部分」export，其他保持真的
//
// 跟 jest.mock("axios") 的差別：
//   jest.mock("模組")              → 全部換成 jest.fn()
//   jest.mock("模組", () => {...}) → 第二個參數回傳什麼，模組就變成什麼（可以只換一部分）
//
// 這裡的設定：
//   default → 換成假的（jest.fn）
//   foo     → 換成假的值
//   bar、pig → 沒動，保持真的
import defaultExport, { foo, bar, pig } from "./mockData"

jest.mock("./mockData", () => {
    // jest.requireActual：在模組被 mock 的情況下，拿到「真的」版本
    // （直接 import 拿到的會是 mock 後的版本，所以要用這個）
    const originalModule = jest.requireActual('./mockData')

    return {
        // 模組有 default export 時要加，讓 Jest 用 ES 模組的方式處理 default
        __esModule: true,
        // 先把真的全部複製進來（default、foo、bar、pig）
        ...originalModule,
        // 再蓋掉想換的；寫在 ... 後面才會覆蓋（跟物件展開的規則一樣）
        default: jest.fn(() => "mocked baz"),
        foo: 'mocked foo'
    }
})
test("should do a partial mock", () => {
    // default 被換成 jest.fn，回傳設定好的假值
    const defaultExportResult = defaultExport()
    // 因為是 jest.fn，可以檢查呼叫紀錄
    expect(defaultExport).toHaveBeenCalled()
    expect(defaultExportResult).toBe("mocked baz")
    // foo 被換成假的值
    expect(foo).toBe('mocked foo')
    // bar 沒被蓋掉，是 ...originalModule 帶進來的真函式
    // 注意：真函式不能用 toHaveBeenCalled，只能檢查它的結果
    expect(bar()).toBe('bar')
    expect(pig).toBe('pppp')
})
