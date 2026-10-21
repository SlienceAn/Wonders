/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react'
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
    test("3.___", async () => {
        fetchBookings.mockResolvedValue([])
        render(<Bookings fetchBookings={fetchBookings} cancelBooking={cancelBooking} />)
        expect(await screen.findByText("沒有預約")).toBeInTheDocument()
        screen.debug()
        expect(screen.getByText("共 0 筆")).toBeInTheDocument()
        expect(screen.queryAllByRole("listitem")).toHaveLength(0)
    })
})
