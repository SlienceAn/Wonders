/** @jest-environment jsdom */
import { render, screen, within } from '@testing-library/react'
import useEvent from '@testing-library/user-event'
import LoginForm from '@/practice/LoginForm'
import UserProfile from '@/practice/UserProfile'
import Bookings, { type Booking } from '@/practice/Bookings'

describe("Login Form", () => {
    test("1.No data , button disabled", () => {
        render(<LoginForm onSubmit={jest.fn()} />)
        const button = screen.getByRole("button", { name: '登入' })
        expect(button).toBeDisabled
    })
    test("2.User typing without @ ", async () => {
        const user = useEvent.setup() // Fake user
        const onSubmit = jest.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        // 使用者行為 
        await user.type(screen.getByLabelText("Email"), "abc")
        await user.type(screen.getByLabelText("密碼"), "12345")
        await user.click(screen.getByRole("button", { name: '登入' }))
        // 檢查畫面和訊息
        expect(screen.getByRole("alert")).toHaveTextContent("Email 格式錯誤")
        expect(onSubmit).not.toHaveBeenCalled()
    })
    test("3.shows an error message and does not submit when the password is shorter than 6 characters", async () => {
        const user = useEvent.setup()
        const onSubmit = jest.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        await user.type(screen.getByLabelText("Email"), "abc@gmail.com")
        await user.type(screen.getByLabelText("密碼"), "12345")
        await user.click(screen.getByRole("button", { name: "登入" }))
        expect(screen.getByRole("alert")).toHaveTextContent("密碼至少 6 碼")
        expect(onSubmit).not.toHaveBeenCalled()
    })
    test("4.submits successfully", async () => {
        const user = useEvent.setup()
        const onSubmit = jest.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        await user.type(screen.getByLabelText("Email"), "abc@gmail.com")
        await user.type(screen.getByLabelText("密碼"), "123456")
        await user.click(screen.getByRole("button", { name: "登入" }))

        expect(onSubmit).toHaveBeenCalled()
        expect(onSubmit).toHaveBeenCalledTimes(1)
        expect(onSubmit).toHaveBeenCalledWith({ email: 'abc@gmail.com', password: '123456' })
        // ── getBy 和 queryBy 的差別 ─────────────────────────
        //            找到 1 個     找不到
        //   getBy     回傳元素     直接丟錯（測試在這行就失敗）
        //   queryBy   回傳元素     回傳 null（不丟錯）
        //
        // 要檢查「有」→ getBy
        // 要檢查「沒有」→ queryBy + .not.toBeInTheDocument()
        //
        // ❌ 錯誤寫法：getByRole 找不到就丟錯，還沒輪到 .not 就失敗了，程式由內往外執行：先跑 getByRole，才跑 expect(...).not）
        // expect(screen.getByRole("alert")).not.toBeInTheDocument()
        // ✅ 正確寫法：queryByRole 找不到回傳 null，.not.toBeInTheDocument() 確認它真的不在
        expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    })
    test("5.enables the login button only after both fields are filled", async () => {
        const user = useEvent.setup()
        render(<LoginForm onSubmit={jest.fn()} />)
        const button = screen.getByRole("button", { name: "登入" })
        await user.type(screen.getByLabelText("Email"), "abc@gmail.com")
        expect(button).toBeDisabled()
        await user.type(screen.getByLabelText("密碼"), "rrtgrtg")
        expect(button).toBeEnabled()
    })
    test("6.shows the typed email and hides the password", async () => {
        const user = useEvent.setup()
        render(<LoginForm onSubmit={jest.fn()} />)
        await user.type(screen.getByLabelText("Email"), "a@gmail.com")
        expect(screen.getByLabelText("Email")).toHaveValue("a@gmail.com")
        expect(screen.getByLabelText("密碼")).toHaveAttribute("type", "password")
    })
    test("7.", async () => {
        const user = useEvent.setup()
        const onSubmit = jest.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        await user.type(screen.getByLabelText("Email"), "abc@gmail.com")
        await user.type(screen.getByLabelText("密碼"), "123456{Enter}")
        expect(onSubmit).toHaveBeenCalled()
        expect(onSubmit).toHaveBeenCalledWith({ "email": "abc@gmail.com", "password": "123456" })
    })
})
describe("API UserProfile", () => {
    let user: ReturnType<typeof useEvent.setup>
    let fetchUser: jest.Mock
    beforeEach(() => {
        user = useEvent.setup(),
            fetchUser = jest.fn().mockResolvedValue({ name: "Pig" })
    })
    test("1.shows the user's name after loading", async () => {
        render(<UserProfile fetchUser={fetchUser} />)
        await user.click(screen.getByRole("button", { name: "載入使用者" }))
        // findByText：等元素出現（打 API 後畫面要更新），回傳 Promise，一定要 await
        // 文字預設要「完全相同」：只寫 "Pig" 找不到，要寫完整的 "使用者：Pig"
        expect(await screen.findByText("使用者：Pig")).toBeVisible()
        expect(fetchUser).toHaveBeenCalled()
        expect(fetchUser).toHaveBeenCalledTimes(1)
    })
    test("2.shows an error message when loading fails", async () => {
        fetchUser = jest.fn().mockRejectedValue(new Error("Network error !!!!"))
        render(<UserProfile fetchUser={fetchUser} />)
        await user.click(screen.getByRole("button", { name: "載入使用者" }))
        // 錯誤訊息要等 API 失敗後才出現 → findBy + await
        expect(await screen.findByText("載入失敗")).toBeVisible()
        // 檢查「不存在」→ queryBy + not.toBeInTheDocument
        // 用 /使用者：/（包含就算）；寫 "使用者" 要完全相同，永遠找不到，等於沒檢查
        expect(screen.queryByText(/使用者：/)).not.toBeInTheDocument()
    })
    test("3. shows a loading message while fetching, then the user's name", async () => {
        const { promise, resolve } = Promise.withResolvers<{ name: string }>()
        fetchUser.mockReturnValue(promise)
        render(<UserProfile fetchUser={fetchUser} />)
        await user.click(screen.getByRole("button", { name: "載入使用者" }))
        // screen.debug()
        expect(screen.getByText("載入中...")).toBeInTheDocument()
        resolve({ name: "Pig" })
        expect(await screen.findByText("使用者：Pig")).toBeInTheDocument()
        // screen.debug()
        expect(screen.queryByText("載入中...")).not.toBeInTheDocument()
    })
})
// 故意「不照時間順序」排，才測得出元件有沒有排序
const data: Booking[] = [
    { id: "1", title: "週會", start: 14, end: 15 },
    { id: "2", title: "面試", start: 10, end: 11 },
    { id: "3", title: "專案週會", start: 16, end: 17 },
]
describe("Use Bookings Components", () => {
    let user: ReturnType<typeof useEvent.setup>
    let fetchBookings: jest.Mock
    let cancelBooking: jest.Mock
    beforeEach(() => {
        user = useEvent.setup()
        fetchBookings = jest.fn().mockResolvedValue(data)
        cancelBooking = jest.fn().mockResolvedValue(undefined)
    })
    test("1. Shows a loading message,then the bookings sorted by start time", async () => {
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(screen.getByText("載入中...")).toBeInTheDocument()
        // 列表
        const items = await screen.findAllByRole("listitem")
        expect(items).toHaveLength(3)
        expect(items[0]).toHaveTextContent("10:00–11:00 面")

        expect(screen.getByText("共 3 筆")).toBeInTheDocument()
        expect(fetchBookings).toHaveBeenCalledWith("A")
    })
    test("2.focuses the screen box and load", async () => {
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(screen.getByLabelText("搜尋")).toHaveFocus()
        await screen.findAllByRole("listitem")
    })
    test("3.shows an empty message when there are no bookings", async () => {
        fetchBookings.mockResolvedValue([])
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(await screen.findByText("沒有預約")).toBeInTheDocument()
        // screen.debug()
        expect(screen.getByText("共 0 筆")).toBeInTheDocument()
        expect(screen.queryAllByRole("listitem")).toHaveLength(0)
    })
    test("4. shows an error message when loading fails", async () => {
        fetchBookings.mockRejectedValue(new Error("失敗~"))
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(await screen.findByRole("alert")).toHaveTextContent("載入失敗")
        expect(screen.queryByText(/共/)).not.toBeInTheDocument()
        screen.debug()
    })
    test("5. filters the bookings by the search keyword", async () => {
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(await screen.findAllByRole("listitem")).toHaveLength(3)
        await user.type(screen.getByLabelText("搜尋"), "週會")
        expect(screen.getAllByRole("listitem")).toHaveLength(2)
        expect(fetchBookings).toHaveBeenCalledTimes(1)
    })
    test("6.", async () => {
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        const item = await screen.findAllByRole("listitem")
        expect(item).toHaveLength(3)

        await user.click(within(item[0]).getByRole("button"))
        expect(cancelBooking).toHaveBeenCalledTimes(1)
        expect(screen.getAllByRole("listitem")).toHaveLength(2) // 少了一筆
        screen.debug()
    })
})
//-------------------------------------------
// // 1.
// const items = [
//     { code: 'A001', name: '螺絲 M3', qty: 120 },
//     { code: 'A002', name: '螺絲 M5', qty: 8 },
//     { code: 'B001', name: '紙箱 大', qty: 45 },
//     { code: 'B003', name: '保麗龍', qty: 65 },
//     { code: 'C001', name: '壓克力', qty: 89 }
// ];
// console.log(items.reduce((sum, item) => sum + item.qty, 0))
// // 2.
// const getLowStock = (items: any[], threshold: number) => {
//     return items.filter((idx) => idx.qty < threshold).map(a => a.name)
// }
// console.log(getLowStock(items, 50))
// console.log(getLowStock(items, 10))
// console.log(getLowStock(items, 2))
// // 3.
// const groupByCategory = (data: any[]) => {
//     return data.reduce((groups, item) => {
//         const key = item.code[0]
//         if (!groups[key]) {
//             groups[key] = []
//         }
//         groups[key].push(item)
//         return groups
//     }, {})
// }
// console.log(groupByCategory(items))
// // 4,
// type Stock = Record<string, number>
// type Inbound = { code: string; qty: number };
// const stock = { A001: 120, A002: 8 };
// const inbound = [
//     { code: 'A002', qty: 50 },
//     { code: 'C001', qty: 30 },
//     { code: 'A001', qty: 10 },
// ];
// const applyInbound = (stock: Stock, inbound: Inbound[]) => {
//     return inbound.reduce((result, items) => {
//         const current = result[items.code] ?? 0
//         result[items.code] = current + items.qty
//         return result
//     }, { ...stock })
// }
// console.log("apply", applyInbound(stock, inbound))
// reduce
// type Order = {
//     id: string;
//     warehouse: string;
//     code: string;
//     qty: number;
//     status: 'pending' | 'shipped' | 'cancelled';
// };

// const orders: Order[] = [
//     { id: 'O1', warehouse: 'W1', code: 'A001', qty: 10, status: 'shipped' },
//     { id: 'O2', warehouse: 'W2', code: 'A002', qty: 5, status: 'pending' },
//     { id: 'O3', warehouse: 'W1', code: 'A001', qty: 3, status: 'pending' },
//     { id: 'O4', warehouse: 'W1', code: 'B001', qty: 8, status: 'cancelled' },
//     { id: 'O5', warehouse: 'W2', code: 'A001', qty: 7, status: 'shipped' },
// ];
// const shippedTotal = (orders: Order[]) => {
//     return orders.reduce((result, items) => {
//         if (items.status === 'shipped') {
//             return result + items.qty
//         }
//         return result
//     }, 0)
// }
// console.log("1. total => ", shippedTotal(orders))
// const countByStatus = (orders: Order[]) => {
//     return orders.reduce((result, items) => {
//         const key = items.status
//         if (result[key] === undefined) {
//             result[key] = 1
//         } else {
//             result[key] += 1
//         }
//         return result
//     }, {} as Record<string, number>)
// }
// console.log("2. count => ", countByStatus(orders))
// const qtyByWarehouse = (orders: Order[]) => {
//     return orders.reduce((result, items) => {
//         if (items.status === "cancelled") {
//             return result
//         }
//         const key = items.warehouse
//         if (!result[key]) {
//             result[key] = items.qty
//         } else {
//             result[key] += items.qty
//         }
//         return result
//     }, {} as Record<string, number>)
// }
// console.log("3. w => ", qtyByWarehouse(orders))
// const indexById = (orders: Order[]) => {
//     return orders.reduce((result, items) => {
//         const key = items.id
//         result[key] = items
//         return result
//     }, {} as Record<string, Order>)
// }
// console.log("4. index => ", indexById(orders))
// const pendingByCodeAndWarehouse = (orders: Order[]) => {
//     return orders.reduce((result, items) => {
//         if (items.status !== "pending") {
//             return result
//         }
//         const code = items.code
//         const wh = items.warehouse
//         if (!result[code]) {
//             result[code] = {}
//         }
//         if (!result[code][wh]) {
//             result[code][wh] = items.qty
//         } else {
//             result[code][wh] += items.qty
//         }
//         return result
//     }, {} as Record<string, Record<string, number>>)
// }
// console.log("5. =>", pendingByCodeAndWarehouse(orders))
// const createOrderNo = (prefix: string) => {
//     let count = 0
//     return () => {
//         count++
//         const num = String(count).padStart(4, '0')
//         return `${prefix} - ${num}`
//     }
// }

// const nextIn = createOrderNo("In")
// const nextOut = createOrderNo("Out")
// console.log(nextIn())
// console.log(nextIn())
// console.log(nextOut())
// console.log(nextIn())

// const fetchStock = (code: string): Promise<number> =>
//     new Promise(resolve =>
//         setTimeout(() => resolve(Math.floor(Math.random() * 100)), 500)
//     );
// fetchStock("AAA").then(res => console.log("AAA", res))
// fetchStock("BBB").then(res => console.log("BBB", res))
// fetchStock("CCC").then(res => console.log("CCC", res))
// const nums = [5, 3, 10, 3, 1, 5, 20, 1]
// const fog = nums.reduce((acc, list) => {
//     if (!acc.includes(list)) {
//         acc.push(list)
//     }
//     return acc
// }, [] as number[]).sort((a, b) => a - b)
// console.log("fog", fog)

// const findMinMax = (arr: number[]) => {
//     let min = arr[0];
//     let max = arr[0];
//     for (let i = 1; i < arr.length; i++) {
//         if (arr[i] < min) {
//             min = arr[i]
//         }
//         if (arr[i] > max) {
//             max = arr[i]
//         }
//     }
//     return { min, max }
// }
// console.log(findMinMax([1, 3, 5, 6, 2, 67, 2, 3]))

// const secondLargest = (arr: number[]) => {
//     if (arr.length === 0) return null
//     let firstMax: number = arr[0]
//     let secondMax: number | null = null
//     for (let i = 1; i < arr.length; i++) {
//         if (arr[i] > firstMax) {
//             secondMax = firstMax
//             firstMax = arr[i]
//         } else if (arr[i] < firstMax && (secondMax === null || arr[i] > secondMax)) {
//             secondMax = arr[i]
//         }
//     }
//     return { firstMax, secondMax }
// }
// console.log("Second => ", secondLargest([45, 76, 76, 76, 76]))

// const reverse = (str: string) => {
//     let result = ''
//     for (let i = str.length - 1; i >= 0; i--) {
//         result += str[i]
//     }
//     return result
//     // return str.split("").reverse().join("")
// }
// console.log("反轉", reverse("Fuck"))

// const fizzBuzz = (n: number) => {
//     let str = ''
//     for (let i = 1; i < n; i++) {
//         if (i % 3 === 0 && i % 5 === 0) {
//             str += 'fizzBuzz'
//         } else if (i % 3 === 0) {
//             str += 'fizz'
//         } else if (i % 5 === 0) {
//             str += 'buzz'
//         } else {
//             str += i
//         }
//     }
//     return str
// }
// console.log("fizzBuzz => ", fizzBuzz(39))

// const mostFrequest = (arr: string[]) => {
//     const count: Record<string, number> = {}
//     for (const item of arr) {
//         if (count[item] === undefined) {
//             count[item] = 1
//         } else {
//             count[item] += 1
//         }
//     }
//     let winner = ''
//     let maxCount = 0
//     for (const key in count) {
//         if (count[key] > maxCount) {
//             maxCount = count[key]
//             winner = key
//         }
//     }
//     return { count, winner }
// }
// console.log("mostFrequest => ", mostFrequest(['A001', 'B001', 'A001', 'C001', 'A001', 'B001']))
// const twoSum = (arr: number[], target: number) => {
//     for (let i = 0; i < arr.length; i++) {
//         for (let j = i + 1; j < arr.length; j++) {
//             if (arr[i] + arr[j] === target) {
//                 return [arr[i], arr[j]]
//             }
//         }
//     }
// }
// console.log("twoSum => ", twoSum([3, 2, 4], 6))
// const intersection = (arr: number[], list: number[]) => {
//     const result: number[] = []
//     for (let i = 0; i < arr.length; i++) {
//         if (list.includes(arr[i]) && !result.includes(arr[i])) {
//             result.push(arr[i])
//         }
//     }
//     return result
// }
// console.log("intersection => ", intersection([1, 2, 2, 3, 3], [1, 2, 2, 3, 4, 5, 6]))
// const chunks = (arr: number[], size: number) => {
//     const result: number[][] = []
//     for (let i = 0; i < arr.length; i += size) {
//         result.push(arr.slice(i, i + size))
//     }
//     return result
// }
// console.log("chunks =>", chunks([1, 3, 5, 6, 7, 8], 3))