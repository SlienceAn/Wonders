"use client";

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
