"use client";

import { useState } from "react";

type Props = {
    onSubmit: (data: { email: string; password: string }) => void;
};

// 練習用的登入表單：沒填完不能送出、格式錯誤顯示訊息、通過才呼叫 onSubmit
export default function LoginForm({ onSubmit }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!email.includes("@")) {
            setError("Email 格式錯誤");
            return;
        }
        if (password.length < 6) {
            setError("密碼至少 6 碼");
            return;
        }
        setError("");
        onSubmit({ email, password });
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="Email">
                Email
                <input id="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label htmlFor="Password">
                密碼
                <input id="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={!email || !password}>
                登入
            </button>
        </form>
    );
}