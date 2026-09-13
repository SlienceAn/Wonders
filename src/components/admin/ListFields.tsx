"use client";

import InlineImageUpload from "@/components/admin/InlineImageUpload";
import { textareaClass } from "@/components/admin/FormPrimitives";
import type { UniqueEntry } from "@/lib/civs";
import type { HistoricalEntry } from "@/lib/civFormValues";

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className={className} aria-hidden>
      <path d="M5 6h10M8 6V4.5h4V6M6 6l.6 9.5A1 1 0 0 0 7.6 16.5h4.8a1 1 0 0 0 1-.95L14 6" />
    </svg>
  );
}
function UpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.9} className={className} aria-hidden>
      <path d="m5 12 5-5 5 5" />
    </svg>
  );
}
function DownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.9} className={className} aria-hidden>
      <path d="m5 8 5 5 5-5" />
    </svg>
  );
}
function PlusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function RowChrome({
  index,
  count,
  onMove,
  onRemove,
  children,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-[#dcd6c8] bg-[#fafaf6] p-2">
      <div className="flex shrink-0 flex-col pt-0.5">
        <button
          type="button"
          onClick={() => onMove(index - 1)}
          disabled={index === 0}
          aria-label="上移"
          className="flex h-4 w-4 items-center justify-center text-[#8c8168] disabled:opacity-25"
        >
          <UpIcon className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index + 1)}
          disabled={index === count - 1}
          aria-label="下移"
          className="flex h-4 w-4 items-center justify-center text-[#8c8168] disabled:opacity-25"
        >
          <DownIcon className="h-3 w-3" />
        </button>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="刪除這一列"
        className="shrink-0 pt-1.5 text-[#b3453d]"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

// 一列一個字串的清單欄位，例如文明加成——每則是一句話，不用拆欄位。
export function StringListField({
  value,
  onChange,
  addLabel,
  placeholder,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  addLabel: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {value.map((item, i) => (
        <RowChrome
          key={i}
          index={i}
          count={value.length}
          onMove={(to) => onChange(move(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
        >
          <input
            type="text"
            value={item}
            placeholder={placeholder}
            onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))}
            className="w-full rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
          />
        </RowChrome>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, ""])}
        className="flex items-center gap-1.5 self-start text-xs font-bold text-[#8b6635]"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
}

export type EntryColumn = { key: string; placeholder: string };

// 每列多個欄位的清單，例如獨有單位（名稱／英文／效果）、文明原型（名稱／英文／年代）。
// 用 Record<string,string> 而不是各自寫死型別，是因為這幾種資料形狀不同、但編輯行為
// 完全一樣——共用一個元件，呼叫端在存檔前再轉成各自真正的型別。
export function EntryListField({
  value,
  columns,
  onChange,
  addLabel,
}: {
  value: Record<string, string>[];
  columns: EntryColumn[];
  onChange: (next: Record<string, string>[]) => void;
  addLabel: string;
}) {
  const emptyRow = () => Object.fromEntries(columns.map((c) => [c.key, ""]));

  return (
    <div className="flex flex-col gap-2">
      {value.map((row, i) => (
        <RowChrome
          key={i}
          index={i}
          count={value.length}
          onMove={(to) => onChange(move(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
        >
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
            {columns.map((col) => (
              <input
                key={col.key}
                type="text"
                value={row[col.key] ?? ""}
                placeholder={col.placeholder}
                onChange={(e) =>
                  onChange(value.map((r, j) => (j === i ? { ...r, [col.key]: e.target.value } : r)))
                }
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
            ))}
          </div>
        </RowChrome>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, emptyRow()])}
        className="flex items-center gap-1.5 self-start text-xs font-bold text-[#8b6635]"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
}

// 獨有單位清單：跟 EntryListField 一樣逐列編輯文字，但每一列多帶一張自己的圖片上傳格——
// 一個文明可能有兩個獨有單位（例如中國的連弩兵、龍舟），各自要有各自的照片，不是整個
// 文明共用一張。slot 對應 api/upload 對 unique_unit 類型的檔名規則（第 n 個單位存成
// <slug>-n.<ext>），跟 castle_prototype 的多張照片是同一套做法。
export function UniqueUnitListField({
  value,
  images,
  nameEn,
  onChange,
  addLabel,
}: {
  value: UniqueEntry[];
  images: (string | null)[];
  nameEn: string;
  onChange: (next: UniqueEntry[]) => void;
  addLabel: string;
}) {
  const emptyRow = (): UniqueEntry => ({ name: "", nameEn: "", effect: "" });

  return (
    <div className="flex flex-col gap-2">
      {value.map((row, i) => (
        <RowChrome
          key={i}
          index={i}
          count={value.length}
          onMove={(to) => onChange(move(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
        >
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="text"
                value={row.name}
                placeholder="中文名稱"
                onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))}
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
              <input
                type="text"
                value={row.nameEn ?? ""}
                placeholder="英文名稱（沒把握留空）"
                onChange={(e) =>
                  onChange(value.map((r, j) => (j === i ? { ...r, nameEn: e.target.value } : r)))
                }
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
              <input
                type="text"
                value={row.effect}
                placeholder="效果說明"
                onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, effect: e.target.value } : r)))}
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
            </div>
            <InlineImageUpload
              nameEn={nameEn}
              type="unique_unit"
              slot={i + 1}
              label={`單位 ${i + 1} 圖示${row.name ? `　${row.name}` : ""}`}
              currentSrc={images[i] ?? null}
              pathHint={`unique_unit/${nameEn.toLowerCase()}-${i + 1}.*`}
            />
          </div>
        </RowChrome>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, emptyRow()])}
        className="flex items-center gap-1.5 self-start text-xs font-bold text-[#8b6635]"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
}

// 文明原型清單：跟 UniqueUnitListField 一樣逐列編輯文字＋每列多帶一塊專屬內容——這裡是
// 一段這個政權自己的說明（note），不是共用一張圖。遊戲資訊頁「文明原型」小節現在是
// 「每個政權自己一段說明」，不再是「一串政權清單＋一段整合說明」，後台編輯跟著改成
// 同一套形狀，不用另外留一個獨立的「整合說明」欄位。
export function HistoricalBasisListField({
  value,
  onChange,
  addLabel,
}: {
  value: HistoricalEntry[];
  onChange: (next: HistoricalEntry[]) => void;
  addLabel: string;
}) {
  const emptyRow = (): HistoricalEntry => ({ nameZh: "", nameEn: "", period: "", note: "" });

  return (
    <div className="flex flex-col gap-2">
      {value.map((row, i) => (
        <RowChrome
          key={i}
          index={i}
          count={value.length}
          onMove={(to) => onChange(move(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
        >
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="text"
                value={row.nameZh}
                placeholder="政權中文名"
                onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, nameZh: e.target.value } : r)))}
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
              <input
                type="text"
                value={row.nameEn}
                placeholder="政權英文名"
                onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, nameEn: e.target.value } : r)))}
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
              <input
                type="text"
                value={row.period}
                placeholder="年代，例如「794 年起」"
                onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, period: e.target.value } : r)))}
                className="w-full min-w-0 rounded-md border border-[#dcd6c8] bg-white px-2.5 py-1.5 text-[12.5px]"
              />
            </div>
            <textarea
              value={row.note}
              placeholder="這個政權的說明"
              onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, note: e.target.value } : r)))}
              rows={2}
              className={textareaClass}
            />
          </div>
        </RowChrome>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, emptyRow()])}
        className="flex items-center gap-1.5 self-start text-xs font-bold text-[#8b6635]"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
}
