"use client";

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <rect x="4.5" y="9" width="11" height="8" rx="1.5" />
      <path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" />
    </svg>
  );
}

export function FieldCard({
  id,
  title,
  hint,
  children,
}: {
  id?: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-4 rounded-xl border border-[#dcd6c8] bg-white p-5 scroll-mt-4">
      <h3 className="mb-0.5 flex items-center gap-2 text-[15px] font-black">
        <span aria-hidden className="h-3.5 w-[3px] shrink-0 rounded-sm bg-[#8b6635]" />
        {title}
      </h3>
      {hint && <p className="mb-3.5 text-xs text-[#75705f]">{hint}</p>}
      <div className={hint ? "" : "mt-3.5"}>{children}</div>
    </section>
  );
}

// 單一欄位的外框：標籤、「已覆寫」標籤、重設連結都長在同一個地方，每個欄位不用
// 各自重寫這三行。overridden 由呼叫端算好傳進來——是不是被改過，取決於目前值
// 跟原始值（civs.ts／wonders.ts）是否相同，這個元件本身不判斷。
export function Field({
  label,
  required,
  overridden,
  onReset,
  children,
}: {
  label: string;
  required?: boolean;
  overridden?: boolean;
  onReset?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-xs font-bold text-[#332c1f]">
        {label}
        {required && <span className="font-black text-[#b3453d]">*</span>}
        {overridden && (
          <span className="ml-auto rounded-full bg-[#faf0dc] px-1.5 py-0.5 text-[10px] font-bold text-[#a5701f]">
            已覆寫
          </span>
        )}
      </label>
      {children}
      {overridden && onReset && (
        <button type="button" onClick={onReset} className="self-start text-[11px] font-bold text-[#8b6635]">
          ↺ 重設為原始值
        </button>
      )}
    </div>
  );
}

export const textInputClass =
  "w-full rounded-lg border border-[#dcd6c8] bg-white px-2.5 py-2 text-[13px] text-[#332c1f]";
export const textareaClass = `${textInputClass} resize-y leading-relaxed`;

// 城堡考究長文、奇觀歷史文章都不開放編輯——不是隱藏，是顯示但鎖定：說明為什麼、
// 第一段預覽、原始檔路徑，讓人知道要改去哪裡改，而不是以為後台漏做了這塊。
export function LockedCard({
  title,
  note,
  snippet,
  pathParts,
}: {
  title: string;
  note: string;
  snippet: string | null;
  pathParts: [string, string, string];
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#c9c1a8] bg-[#f1efe7] p-4">
      <div className="mb-1.5 flex items-center gap-2">
        <LockIcon className="h-[15px] w-[15px] shrink-0 text-[#8a8370]" />
        <b className="text-[13.5px] font-black text-[#5c5645]">{title}</b>
        <span className="ml-auto rounded-full bg-[#e6e0cd] px-2 py-0.5 text-[10.5px] font-bold text-[#8a8370]">
          唯讀
        </span>
      </div>
      <p className="mb-2.5 text-xs leading-relaxed text-[#6b6552]">{note}</p>
      {snippet && (
        <div className="mb-2.5 rounded-lg border border-[#e6e0cd] bg-white px-3 py-2 text-[12.5px] leading-relaxed text-[#7a745f]">
          「{snippet}」
        </div>
      )}
      <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#8a836c]">
        📄
        <code className="rounded border border-[#e6e0cd] bg-white px-1.5 py-0.5">{pathParts[0]}</code>
        →
        <code className="rounded border border-[#e6e0cd] bg-white px-1.5 py-0.5">{pathParts[1]}</code>
        <span>{pathParts[2]}</span>
      </div>
    </div>
  );
}
