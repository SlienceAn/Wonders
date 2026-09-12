"use client";

import { useDetailView } from "@/components/DetailViewSwitch";

function splitName(name: string): { zh: string; en: string } {
  const [zh, ...rest] = name.split(" ");
  return { zh, en: rest.join(" ") };
}

// 遊戲資訊分頁裡、城堡模型下方的一列入口，取代原本 200px 高、要裁切再「展開全文」的考究區塊。
// 考據長到四五百字後那個區塊塞不下了；長文搬去「城堡考究」分頁，這裡只留標題、原型建築
// 名單，以及一顆切過去的按鈕——不放縮圖，縮圖跟遊戲模型長得太像，這裡只需要文字資訊。
// 切過去要捲回頂端——手機內容長，不捲的話會落在文章中段。
export default function CastleEntryRow({ names }: { names: string[] }) {
  const { setView } = useDetailView();
  const count = names.length;
  return (
    <div className="flex w-full shrink-0 items-center gap-4 rounded-lg border border-border-gold bg-parchment-panel p-3.5 pr-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-center gap-1.5 font-serif-tc text-[15px] font-bold text-brown">
          <span aria-hidden className="inline-block h-3 w-[3px] shrink-0 rounded-sm bg-gold-dark" />
          原型建築
          <span className="rounded-full bg-gold-dark px-2.5 py-0.5 text-[11px] font-bold text-white">
            {count === 0 ? "無特定原型建築" : `原型 ${count} 處`}
          </span>
        </p>
        {count > 0 && (
          <ul className="flex flex-col gap-0.5">
            {names.map((name) => {
              const { zh, en } = splitName(name);
              return (
                <li key={name} className="flex items-baseline gap-2 text-sm">
                  <span aria-hidden className="text-[6px] text-gold-dark">●</span>
                  <span className="font-serif-tc font-black text-brown">{zh}</span>
                  {en && <span className="font-mono text-xs text-gold-dark">{en}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setView("castle");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-gold-dark px-4 font-serif-tc text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-brown active:scale-95"
      >
        閱讀考究 →
      </button>
    </div>
  );
}
