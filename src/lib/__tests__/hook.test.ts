// 生命週期
// hooks 的「作用範圍」和「執行順序」示範
const log: string[] = []
beforeAll(() => log.push("【檔案】beforeAll"))
afterAll(() => {
    log.push("【檔案】afterAll")
    console.log("log => ", log)
})
beforeEach(() => log.push("【檔案】beforeEach"))
afterEach(() => log.push("【檔案】afterEach"))
describe("A組", () => {
    // ── 放在 A 組裡：只管 A 組的測試 ──
    beforeAll(() => log.push("  【A】beforeAll"))
    afterAll(() => log.push("  【A】afterAll"))
    beforeEach(() => log.push("  【A】beforeEach"))
    afterEach(() => log.push("  【A】afterEach"))
    test("a1", () => { log.push("    a1 執行") })
    test("a2", () => { log.push("    a2 執行") })
})
describe("B組", () => {
    // B 組沒有自己的 hook
    test("b1", () => { log.push("    b1 執行") })
})

// 綜合題 : 預約會議室
type Booking = {
    roomId: string,
    start: number,
    end: number,
    userId: string
}
type BookingDeps = {
    getBookings: (roomId: string) => Promise<{ start: number; end: number }[]>;  // 查這間已有的預約
    save: (booking: Booking) => Promise<{ id: string }>;                         // 存進資料庫
    notify: (userId: string, bookingId: string) => Promise<void>;                 // 寄通知信
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function bookRoom(booking: Booking, deps: BookingDeps) {
    // 1. 開始時間要早於結束時間
    if (booking.start >= booking.end) throw new Error("時間不正確");
    // 2. 跟已有的預約重疊就擋掉
    const existing = await deps.getBookings(booking.roomId);
    const conflict = existing.some((b) => booking.start < b.end && b.start < booking.end);
    if (conflict) throw new Error("時段已被預約");
    // 3. 存檔，失敗就等 1 秒重試，最多 3 次
    let saved: { id: string } | undefined;
    for (let i = 1; i <= 3; i++) {
        try {
            saved = await deps.save(booking);
            break;
        } catch (err) {
            if (i === 3) throw err;
            await sleep(1000);
        }
    }
    // 4. 寄通知信；寄信失敗不影響預約結果
    deps.notify(booking.userId, saved!.id).catch(() => { });
    return saved!.id;
}
describe("綜合題 : 預約會議室", () => {
    let deps: {
        getBookings: jest.Mock,
        save: jest.Mock,
        notify: jest.Mock
    }
    // 一筆預約：A 會議室，10:00–11:00，使用者 u1
    const req: Booking = { roomId: "A", start: 10, end: 11, userId: "u1" }
    beforeEach(() => {
        deps = {
            getBookings: jest.fn().mockResolvedValue([]),
            save: jest.fn().mockResolvedValue({ id: "b1" }),
            notify: jest.fn().mockResolvedValue(undefined)
        }
    })
    test("正常預約", async () => {
        const id = await bookRoom(req, deps)
        expect(id).toBe("b1")
        expect(deps.getBookings).toHaveBeenCalledWith("A")
        expect(deps.save).toHaveBeenCalledTimes(1)
        expect(deps.save).toHaveBeenCalledWith(req)
        expect(deps.notify).toHaveBeenCalledWith("u1", "b1")
    })
})