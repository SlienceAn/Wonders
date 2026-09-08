"use client";

import { useRef, useState } from "react";
import type { UploadType } from "@/lib/uploadTypes";

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className={className} aria-hidden>
      <path d="M10 13V4M6.5 7.5 10 4l3.5 3.5M4 15.5v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-1" />
    </svg>
  );
}

// 圖片就地上傳：縮圖、檔案路徑、上傳鈕擠在同一列，取代「先去另一個表單選文明選類型」。
// 上傳成功後直接顯示瀏覽器本地的 blob 預覽，不去猜伺服器圖片的快取行為——反正這個檔案
// 路徑本來就不會變（同一個 slug），瀏覽器快取跟 Next/Image 優化器都可能認得同一個網址，
// 用本地預覽最保險，重新整理頁面自然會拿到磁碟上的新檔案。
export default function InlineImageUpload({
  nameEn,
  type,
  slot,
  label,
  currentSrc,
  pathHint,
}: {
  nameEn: string;
  type: UploadType;
  /** 城堡原型建築第幾張，1-based；其他類型不需要 */
  slot?: number;
  label: string;
  currentSrc: string | null;
  pathHint: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setStatus("uploading");

    const formData = new FormData();
    formData.append("nameEn", nameEn);
    formData.append("type", type);
    if (slot) formData.append("slot", String(slot));
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? `上傳失敗（HTTP ${res.status}）`);
      }
      setStatus("idle");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "上傳失敗，請重試");
      setStatus("error");
    } finally {
      e.target.value = "";
    }
  };

  const shown = preview ?? currentSrc;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#dcd6c8] bg-[#fafaf6] p-2">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#dcd6c8] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- 本機上傳預覽用 blob URL／任意副檔名，非 next/image 靜態資源 */}
        {shown ? <img src={shown} alt="" className="h-full max-w-full object-contain" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <b className="block truncate text-[12.5px] font-bold">{label}</b>
        <span className="block truncate font-mono text-[11px] text-[#75705f]">{pathHint}</span>
        {status === "uploading" && <span className="text-[11px] font-bold text-[#a5701f]">上傳中…</span>}
        {status === "error" && (
          <span className="block truncate text-[11px] font-bold text-[#b3453d]" title={errorMessage ?? undefined}>
            {errorMessage}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#dcd6c8] bg-white px-3 py-2 text-xs font-bold text-[#332c1f] hover:bg-[#faf9f5]"
      >
        <UploadIcon className="h-3.5 w-3.5 shrink-0" />
        更換圖片
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".webp,.jpg,.jpeg,.png,image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
