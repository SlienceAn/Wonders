"use client";

import { useState } from "react";
import { UPLOAD_TYPES, type UploadType } from "@/lib/uploadTypes";

type CivOption = { nameZh: string; nameEn: string };

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; path: string }
  | { state: "error"; message: string };

export default function UploadForm({ civs }: { civs: CivOption[] }) {
  const [nameEn, setNameEn] = useState(civs[0]?.nameEn ?? "");
  const [type, setType] = useState<UploadType>(UPLOAD_TYPES[0].value);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatus({ state: "error", message: "請先選擇要上傳的圖片" });
      return;
    }

    setStatus({ state: "submitting" });
    const formData = new FormData();
    formData.append("nameEn", nameEn);
    formData.append("type", type);
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ state: "error", message: data.error ?? "上傳失敗" });
        return;
      }
      setStatus({ state: "success", path: data.path });
      setFile(null);
      setPreviewUrl(null);
    } catch {
      setStatus({ state: "error", message: "上傳失敗，請確認開發伺服器是否還在執行" });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded border border-border-gold bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="nameEn" className="text-sm font-semibold text-brown">
          文明
        </label>
        <select
          id="nameEn"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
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
        <label htmlFor="type" className="text-sm font-semibold text-brown">
          圖片類型
        </label>
        <select
          id="type"
          value={type}
          onChange={(e) => setType(e.target.value as UploadType)}
          className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft"
        >
          {UPLOAD_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="file" className="text-sm font-semibold text-brown">
          上傳照片
        </label>
        <input
          id="file"
          type="file"
          accept=".webp,.jpg,.jpeg,.png,image/*"
          onChange={handleFileChange}
          className="w-full rounded border border-border-gold bg-white px-3 py-2 text-sm text-brown-soft file:mr-3 file:rounded file:border-0 file:bg-gold-dark file:px-3 file:py-1.5 file:text-white"
        />
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- 本機上傳前預覽，非 next/image 資源
          <img
            src={previewUrl}
            alt="上傳預覽"
            className="mt-2 max-h-48 rounded border border-border-gold object-contain"
          />
        )}
      </div>

      <button
        type="submit"
        disabled={status.state === "submitting"}
        className="rounded bg-gold-dark py-2 text-sm font-semibold text-white transition-colors hover:bg-brown disabled:opacity-60"
      >
        {status.state === "submitting" ? "上傳中…" : "上傳"}
      </button>

      {status.state === "success" && (
        <p className="text-sm text-green-700">
          上傳成功：<code className="text-xs">{status.path}</code>
        </p>
      )}
      {status.state === "error" && (
        <p className="text-sm text-red-700">{status.message}</p>
      )}
    </form>
  );
}
