"use client";

import { useState } from "react"

type Props = {
    fetchUser: () => Promise<{ name: string }>
}

export default function UserProfile({ fetchUser }: Props) {
    const [name, setName] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleClick = async () => {
        setLoading(true)
        setError("")
        try {
            const res = await fetchUser()
            setName(res.name)
        } catch {
            setError("載入失敗")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <button onClick={handleClick}>載入使用者</button>
            {loading && <p>載入中...</p>}
            {name && <p>使用者：{name}</p>}
            {error && <p role="alert">{error}</p>}
        </div>
    )
}