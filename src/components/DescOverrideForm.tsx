"use client";

import { useMemo, useState } from "react";

type CivOption = { nameZh: string; nameEn: string; desc: string };

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success" }
  | { state: "error"; message: string };

export default function DescOverrideForm({ civs }: { civs: CivOption[] }) {
  const [nameEn, setNameEn] = useState(civs[0]?.nameEn ?? "");
  const civByName = useMemo(() => new Map(civs.map((c) => [c.nameEn, c])), [civs]);
  const [desc, setDesc] = useState(civByName.get(nameEn)?.desc ?? "");
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const handleCivChange = (value: string) => {
    setNameEn(value);
    setDesc(civByName.get(value)?.desc ?? "");
    setStatus({ state: "idle" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim()) {
      setStatus({ state: "error", message: "簡介不能是空白" });
      return;
    }

    setStatus({ state: "submitting" });
    try {
      const res = await fetch("/api/civ-desc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameEn, desc }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ state: "error", message: data.error ?? "儲存失敗" });
        return;
      }
      setStatus({ state: "success" });
    } catch {
      setStatus({ state: "error", message: "儲存失敗，請確認開發伺服器是否還在執行" });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded border border-border-gold bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="desc-nameEn" className="text-sm font-semibold text-brown">
          文明
        </label>
        <select
          id="desc-nameEn"
          value={nameEn}
          onChange={(e) => handleCivChange(e.target.value)}
          className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
        >
          {civs.map((civ) => (
            <option key={civ.nameEn} value={civ.nameEn}>
              {civ.nameZh}（{civ.nameEn}）
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="desc-text" className="text-sm font-semibold text-brown">
          文明簡介
        </label>
        <textarea
          id="desc-text"
          value={desc}
          onChange={(e) => {
            setDesc(e.target.value);
            setStatus({ state: "idle" });
          }}
          rows={5}
          className="w-full resize-y rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
        />
      </div>

      <button
        type="submit"
        disabled={status.state === "submitting"}
        className="rounded bg-gold-dark py-2 text-sm font-semibold text-white transition-colors hover:bg-brown disabled:opacity-60"
      >
        {status.state === "submitting" ? "儲存中…" : "儲存簡介"}
      </button>

      {status.state === "success" && (
        <p className="text-sm text-green-700">已儲存，重新整理文明詳細頁即可看到新簡介。</p>
      )}
      {status.state === "error" && <p className="text-sm text-red-700">{status.message}</p>}
    </form>
  );
}
