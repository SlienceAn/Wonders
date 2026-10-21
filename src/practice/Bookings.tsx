"use client"
import { useEffect, useState, useRef, useMemo } from "react"

export type Booking = {
    id: string,
    title: string,
    start: number,
    end: number
}
type Props = {
    fetchBookings: (room: string) => Promise<Booking[]>,
    cancelBooking: (id: string) => Promise<void>
}

function useBookings(room: string, fetchBookings: Props["fetchBookings"]) {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
    useEffect(() => {
        let ignore = false;
        setStatus("loading");
        fetchBookings(room)
            .then((data) => {
                if (ignore) return;
                setBookings(data);
                setStatus("success");
            })
            .catch(() => {
                if (ignore) return;
                setStatus("error");
            });
        return () => {
            ignore = true;
        };
    }, [room, fetchBookings]);
    return { bookings, setBookings, status }
}

export default function BookingList({ fetchBookings, cancelBooking }: Props) {
    const [room, setRoom] = useState("A")
    const [keyword, setKeyword] = useState("")
    const [cancelError, setCancelError] = useState("")
    const searchRef = useRef<HTMLInputElement>(null)
    const { bookings, setBookings, status } = useBookings(room, fetchBookings);

    useEffect(() => {
        searchRef.current?.focus()
    }, [])
    const visible = useMemo(
        () => bookings.filter((b) => b.title.includes(keyword)).sort((a, b) => a.start - b.start),
        [bookings, keyword]
    )
    async function handleCancel(id: string) {
        setCancelError("")
        try {
            await cancelBooking(id)
            setBookings((prev) => prev.filter((b) => b.id !== id))
        } catch {
            setCancelError("取消失敗,請稍後重試")
        }
    }
    return (
        <section>
            <label>
                會議室
                <select value={room} onChange={(e) => setRoom(e.target.value)}>
                    <option value="A">A 會議室</option>
                    <option value="B">B 會議室</option>
                </select>
            </label>
            <label>
                搜尋
                <input ref={searchRef} value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </label>
            {status === "loading" && <p>載入中...</p>}
            {status === "error" && <p role="alert">載入失敗</p>}
            {cancelError && <p role="alert">{cancelError}</p>}
            {status === "success" && (
                <>
                    <p>共 {visible.length} 筆</p>
                    {visible.length === 0 ? (
                        <p>沒有預約</p>
                    ) : (
                        <ul>
                            {visible.map((b) => (
                                <li key={b.id}>
                                    {b.start}:00–{b.end}:00 {b.title}
                                    <button onClick={() => handleCancel(b.id)}>取消 {b.title}</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </section>
    )
}
