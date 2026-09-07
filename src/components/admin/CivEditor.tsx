"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { REGIONS } from "@/lib/civMeta";
import { CIV_OVERRIDE_KEYS, type CivOverrideKey } from "@/lib/overrideKeys";
import { WONDER_OVERRIDE_KEYS, type WonderOverrideKey } from "@/lib/overrideKeys";
import type { CivFormValues, WonderFormValues } from "@/lib/civFormValues";
import { Field, FieldCard, LockedCard, textInputClass, textareaClass } from "@/components/admin/FormPrimitives";
import { StringListField, EntryListField } from "@/components/admin/ListFields";
import InlineImageUpload from "@/components/admin/InlineImageUpload";

// ── 城堡原型建築的名稱是存成單一字串「中文 English」（跟站上 castlePrototypeNames
// 的既有格式一致，CastleResearch.tsx 用同一個切法還原），這裡拆成兩個輸入框編輯，
// 存檔前再合回去，不改資料格式。 ──
function splitProtoName(s: string): { zh: string; en: string } {
  const idx = s.indexOf(" ");
  return idx === -1 ? { zh: s, en: "" } : { zh: s.slice(0, idx), en: s.slice(idx + 1) };
}
function joinProtoName(zh: string, en: string): string {
  const z = zh.trim();
  const e = en.trim();
  return e ? `${z} ${e}` : z;
}

function eq(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

const PRESERVATION_OPTIONS: { value: WonderFormValues["preservationStatus"]; label: string }[] = [
  { value: "", label: "未設定" },
  { value: "intact", label: "完整" },
  { value: "partial", label: "部分" },
  { value: "gone", label: "毀損" },
];

const SECTIONS = [
  ["basic", "基本資料"],
  ["desc", "簡介"],
  ["icon", "圖徽／浮水印"],
  ["unique", "獨有單位／科技"],
  ["bonus", "文明加成"],
  ["origin", "文明原型"],
  ["castle", "城堡"],
  ["wonder", "奇觀地點"],
] as const;

export default function CivEditor({
  nameZh,
  nameEn,
  base,
  initial,
  overriddenKeysInit,
  wonderBase,
  wonderInitial,
  wonderOverriddenKeysInit,
  images,
  lockedCastleReference,
  lockedWonderArticle,
}: {
  nameZh: string;
  nameEn: string;
  base: CivFormValues;
  initial: CivFormValues;
  overriddenKeysInit: CivOverrideKey[];
  wonderBase: WonderFormValues;
  wonderInitial: WonderFormValues;
  wonderOverriddenKeysInit: WonderOverrideKey[];
  images: {
    icon: string | null;
    watermark: string | null;
    castle: string | null;
    uniqueUnit: string | null;
    prototypes: (string | null)[];
    wonderRender: string | null;
    realWonder: string | null;
  };
  lockedCastleReference: string | null;
  lockedWonderArticle: { exists: boolean; snippet: string | null };
}) {
  const router = useRouter();
  const [values, setValues] = useState<CivFormValues>(initial);
  const [wonderValues, setWonderValues] = useState<WonderFormValues>(wonderInitial);
  const [overriddenKeys, setOverriddenKeys] = useState<Set<CivOverrideKey>>(new Set(overriddenKeysInit));
  const [wonderOverriddenKeys, setWonderOverriddenKeys] = useState<Set<WonderOverrideKey>>(
    new Set(wonderOverriddenKeysInit),
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // 「跟原始值（civs.ts／wonders.ts）比起來改過了嗎」跟「跟上次存檔比起來有沒有還沒
  // 存的變更」是兩個不同的問題——存檔按鈕該不該亮，看的是後者。這兩份 saved snapshot
  // 一開始等於 initial／wonderInitial，每次存檔成功就往前推進一次，不然存檔後只要這個
  // 欄位本來就跟原始值不同（例如已經被覆寫過），「有未儲存的變更」會永遠消不掉。
  const [savedValues, setSavedValues] = useState<CivFormValues>(initial);
  const [savedWonderValues, setSavedWonderValues] = useState<WonderFormValues>(wonderInitial);

  const set = <K extends keyof CivFormValues>(key: K, value: CivFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));
  const setWonder = <K extends keyof WonderFormValues>(key: K, value: WonderFormValues[K]) =>
    setWonderValues((v) => ({ ...v, [key]: value }));

  const isOverridden = (key: CivOverrideKey) => !eq(values[key], base[key]);
  const isWonderOverridden = (key: WonderOverrideKey) => !eq(wonderValues[key], wonderBase[key]);
  const resetField = (key: CivOverrideKey) => set(key, base[key] as never);
  const resetWonderField = (key: WonderOverrideKey) => setWonder(key, wonderBase[key] as never);

  const hasChanges = useMemo(() => {
    const civChanged = CIV_OVERRIDE_KEYS.some((k) => !eq(values[k], savedValues[k]));
    const wonderChanged = WONDER_OVERRIDE_KEYS.some((k) => !eq(wonderValues[k], savedWonderValues[k]));
    return civChanged || wonderChanged;
  }, [values, savedValues, wonderValues, savedWonderValues]);

  const handleCancel = () => {
    setValues(savedValues);
    setWonderValues(savedWonderValues);
    setStatus("idle");
  };

  const handleSave = async () => {
    setStatus("saving");
    const civPatch: Record<string, unknown> = {};
    const civClear: CivOverrideKey[] = [];
    for (const key of CIV_OVERRIDE_KEYS) {
      if (eq(values[key], base[key])) {
        if (overriddenKeys.has(key)) civClear.push(key);
      } else {
        civPatch[key] = values[key];
      }
    }
    const wonderPatch: Record<string, unknown> = {};
    const wonderClear: WonderOverrideKey[] = [];
    for (const key of WONDER_OVERRIDE_KEYS) {
      if (eq(wonderValues[key], wonderBase[key])) {
        if (wonderOverriddenKeys.has(key)) wonderClear.push(key);
      } else {
        wonderPatch[key] = wonderValues[key];
      }
    }

    try {
      const [r1, r2] = await Promise.all([
        fetch("/api/civ-fields", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nameEn, patch: civPatch, clear: civClear }),
        }),
        fetch("/api/wonder-fields", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nameEn, patch: wonderPatch, clear: wonderClear }),
        }),
      ]);
      if (!r1.ok || !r2.ok) throw new Error();

      setOverriddenKeys((prev) => {
        const next = new Set(prev);
        for (const k of Object.keys(civPatch)) next.add(k as CivOverrideKey);
        for (const k of civClear) next.delete(k);
        return next;
      });
      setWonderOverriddenKeys((prev) => {
        const next = new Set(prev);
        for (const k of Object.keys(wonderPatch)) next.add(k as WonderOverrideKey);
        for (const k of wonderClear) next.delete(k);
        return next;
      });
      setSavedValues(values);
      setSavedWonderValues(wonderValues);
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  };

  const protoRows = values.castlePrototypeNames.map(splitProtoName);
  const setProtoRows = (rows: { zh: string; en: string }[]) =>
    set(
      "castlePrototypeNames",
      rows.map((r) => joinProtoName(r.zh ?? "", r.en ?? "")),
    );

  return (
    <div className="grid grid-cols-[180px_1fr] items-start gap-5">
      <nav className="sticky top-6 flex flex-col gap-0.5 rounded-lg border border-[#dcd6c8] bg-white p-1.5">
        {SECTIONS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="rounded-md px-2.5 py-2 text-[12.5px] font-bold text-[#75705f] hover:bg-[#f3ecd9] hover:text-[#7a5a1e]"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="min-w-0">
        <FieldCard id="basic" title="基本資料" hint="中文／英文名稱是跨資料表的識別鍵，暫不開放在後台改名，避免跟修道院分組、奇觀資料對不上">
          <div className="mb-3.5 grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-[#332c1f]">中文名稱</span>
              <div className={`${textInputClass} bg-[#f4f2ec] text-[#75705f]`}>{nameZh}</div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-[#332c1f]">英文名稱</span>
              <div className={`${textInputClass} bg-[#f4f2ec] text-[#75705f]`}>{nameEn}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="文明類型" overridden={isOverridden("civType")} onReset={() => resetField("civType")}>
              <input
                type="text"
                value={values.civType}
                onChange={(e) => set("civType", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field label="地區分類" overridden={isOverridden("region")} onReset={() => resetField("region")}>
              <select
                value={values.region}
                onChange={(e) => set("region", e.target.value)}
                className={textInputClass}
              >
                {!REGIONS.includes(values.region) && values.region && (
                  <option value={values.region}>{values.region}（未知地區）</option>
                )}
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="建築風格"
              overridden={isOverridden("architecture")}
              onReset={() => resetField("architecture")}
            >
              <input
                type="text"
                value={values.architecture}
                onChange={(e) => set("architecture", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field label="所屬資料片" overridden={isOverridden("expansion")} onReset={() => resetField("expansion")}>
              <input
                type="text"
                value={values.expansion}
                onChange={(e) => set("expansion", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field
              label="備用圖示（emoji）"
              overridden={isOverridden("icon")}
              onReset={() => resetField("icon")}
            >
              <input
                type="text"
                value={values.icon}
                onChange={(e) => set("icon", e.target.value)}
                placeholder="⛩️"
                className={`${textInputClass} w-24`}
              />
            </Field>
          </div>
          <div className="mt-3.5">
            <InlineImageUpload
              nameEn={nameEn}
              type="icon"
              label="文明圖徽"
              currentSrc={images.icon}
              pathHint={`icons/${nameEn.toLowerCase()}.*`}
            />
          </div>
        </FieldCard>

        <FieldCard id="desc" title="簡介" hint="卡片背面與詳細頁「文明特色」段落">
          <Field label="簡介內容" required overridden={isOverridden("desc")} onReset={() => resetField("desc")}>
            <textarea
              value={values.desc}
              onChange={(e) => set("desc", e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </Field>
        </FieldCard>

        <FieldCard id="icon" title="圖徽／浮水印小知識">
          <div className="flex flex-col gap-3.5">
            <Field
              label="圖徽取材說明"
              overridden={isOverridden("iconTrivia")}
              onReset={() => resetField("iconTrivia")}
            >
              <textarea
                value={values.iconTrivia}
                onChange={(e) => set("iconTrivia", e.target.value)}
                rows={2}
                className={textareaClass}
              />
            </Field>
            <Field
              label="浮水印取材說明"
              overridden={isOverridden("watermarkTrivia")}
              onReset={() => resetField("watermarkTrivia")}
            >
              <textarea
                value={values.watermarkTrivia}
                onChange={(e) => set("watermarkTrivia", e.target.value)}
                rows={2}
                className={textareaClass}
              />
            </Field>
            <InlineImageUpload
              nameEn={nameEn}
              type="watermark"
              label="浮水印圖示"
              currentSrc={images.watermark}
              pathHint={`ui_icon/${nameEn.toLowerCase()}.*`}
            />
          </div>
        </FieldCard>

        <FieldCard id="unique" title="獨有單位／科技" hint="逐列編輯；效果欄是遊戲資訊頁卡片上顯示的短說明">
          <div className="grid grid-cols-2 gap-3.5 mb-4">
            <Field label="獨有單位（短標籤）" overridden={isOverridden("uniqueUnit")} onReset={() => resetField("uniqueUnit")}>
              <input type="text" value={values.uniqueUnit} onChange={(e) => set("uniqueUnit", e.target.value)} className={textInputClass} />
            </Field>
            <Field label="獨有科技（短標籤）" overridden={isOverridden("uniqueTechs")} onReset={() => resetField("uniqueTechs")}>
              <input type="text" value={values.uniqueTechs} onChange={(e) => set("uniqueTechs", e.target.value)} className={textInputClass} />
            </Field>
          </div>

          <p className="mb-1.5 text-[11.5px] font-bold text-[#75705f]">獨有單位詳細卡</p>
          <EntryListField
            value={values.uniqueUnitDetails}
            columns={[
              { key: "name", placeholder: "中文名稱" },
              { key: "nameEn", placeholder: "英文名稱（沒把握留空）" },
              { key: "effect", placeholder: "效果說明" },
            ]}
            onChange={(rows) => set("uniqueUnitDetails", rows as CivFormValues["uniqueUnitDetails"])}
            addLabel="新增單位"
          />

          <p className="mb-1.5 mt-4 text-[11.5px] font-bold text-[#75705f]">獨有科技詳細卡</p>
          <EntryListField
            value={values.uniqueTechDetails}
            columns={[
              { key: "name", placeholder: "中文名稱" },
              { key: "nameEn", placeholder: "英文名稱（沒把握留空）" },
              { key: "effect", placeholder: "效果說明" },
            ]}
            onChange={(rows) => set("uniqueTechDetails", rows as CivFormValues["uniqueTechDetails"])}
            addLabel="新增科技"
          />

          <div className="mt-4">
            <InlineImageUpload
              nameEn={nameEn}
              type="unique_unit"
              label="獨有單位圖示"
              currentSrc={images.uniqueUnit}
              pathHint={`unique_unit/${nameEn.toLowerCase()}.*`}
            />
          </div>
        </FieldCard>

        <FieldCard id="bonus" title="文明加成／團隊加成" hint="每則一句話，重點字可用 **粗體** 語法標記">
          <StringListField value={values.civBonuses} onChange={(v) => set("civBonuses", v)} addLabel="新增一條加成" />
          <div className="mt-3.5">
            <Field label="團隊加成" overridden={isOverridden("teamBonus")} onReset={() => resetField("teamBonus")}>
              <input type="text" value={values.teamBonus} onChange={(e) => set("teamBonus", e.target.value)} className={textInputClass} />
            </Field>
          </div>
        </FieldCard>

        <FieldCard id="origin" title="文明原型" hint="對應真實歷史政權；多筆時依時間先後排列">
          <EntryListField
            value={values.historicalBasis}
            columns={[
              { key: "nameZh", placeholder: "政權中文名" },
              { key: "nameEn", placeholder: "政權英文名" },
              { key: "period", placeholder: "年代，例如「794 年起」" },
            ]}
            onChange={(rows) => set("historicalBasis", rows as CivFormValues["historicalBasis"])}
            addLabel="新增政權"
          />
          <div className="mt-3.5">
            <Field
              label="整合說明"
              overridden={isOverridden("historicalBasisNote")}
              onReset={() => resetField("historicalBasisNote")}
            >
              <textarea
                value={values.historicalBasisNote}
                onChange={(e) => set("historicalBasisNote", e.target.value)}
                rows={3}
                className={textareaClass}
              />
            </Field>
          </div>
        </FieldCard>

        <FieldCard id="castle" title="城堡" hint="原型建築名稱、來源連結、照片可編；長篇考據見下方鎖定卡片">
          <p className="mb-1.5 text-[11.5px] font-bold text-[#75705f]">原型建築名稱</p>
          <EntryListField
            value={protoRows}
            columns={[
              { key: "zh", placeholder: "中文名稱" },
              { key: "en", placeholder: "English name" },
            ]}
            onChange={(rows) => setProtoRows(rows as { zh: string; en: string }[])}
            addLabel="新增原型建築"
          />

          <div className="mt-3.5">
            <Field
              label="考據來源連結"
              overridden={isOverridden("castleSource")}
              onReset={() => resetField("castleSource")}
            >
              <input
                type="text"
                value={values.castleSource}
                onChange={(e) => set("castleSource", e.target.value)}
                placeholder="https://ageofempires.fandom.com/wiki/…"
                className={textInputClass}
              />
            </Field>
          </div>

          <div className="mt-3.5 flex flex-col gap-2.5">
            <InlineImageUpload
              nameEn={nameEn}
              type="castle"
              label="城堡模型"
              currentSrc={images.castle}
              pathHint={`castle/${nameEn.toLowerCase()}.*`}
            />
            {values.castlePrototypeNames.map((name, i) => (
              <InlineImageUpload
                key={i}
                nameEn={nameEn}
                type="castle_prototype"
                slot={i + 1}
                label={`原型照片 ${i + 1}${name ? `　${splitProtoName(name).zh}` : ""}`}
                currentSrc={images.prototypes[i] ?? null}
                pathHint={`castle_prototype/${nameEn.toLowerCase()}-${i + 1}.*`}
              />
            ))}
          </div>

          <div className="mt-3.5">
            <LockedCard
              title="城堡考究長文"
              note="這段考據需要查證史料、搭配文繞圖排版與來源連結，不適合放進通用文字框編輯。要修改請直接編輯原始檔，或等專門的文章編輯器。"
              snippet={lockedCastleReference ? lockedCastleReference.slice(0, 70) + (lockedCastleReference.length > 70 ? "……" : "") : null}
              pathParts={["src/lib/civs.ts", "castleReference", `（${nameEn}）`]}
            />
          </div>
        </FieldCard>

        <FieldCard id="wonder" title="奇觀地點" hint="wonders.ts 的結構化資料；長篇文章見下方唯讀分區">
          <div className="grid grid-cols-2 gap-3.5">
            <Field
              label="奇觀名稱"
              overridden={isWonderOverridden("worldWonder")}
              onReset={() => resetWonderField("worldWonder")}
            >
              <input
                type="text"
                value={wonderValues.worldWonder}
                onChange={(e) => setWonder("worldWonder", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field
              label="建造年代"
              overridden={isWonderOverridden("constructionPeriod")}
              onReset={() => resetWonderField("constructionPeriod")}
            >
              <input
                type="text"
                value={wonderValues.constructionPeriod}
                onChange={(e) => setWonder("constructionPeriod", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field
              label="現代國家"
              overridden={isWonderOverridden("modernCountry")}
              onReset={() => resetWonderField("modernCountry")}
            >
              <input
                type="text"
                value={wonderValues.modernCountry}
                onChange={(e) => setWonder("modernCountry", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field
              label="現代城市"
              overridden={isWonderOverridden("modernCity")}
              onReset={() => resetWonderField("modernCity")}
            >
              <input
                type="text"
                value={wonderValues.modernCity}
                onChange={(e) => setWonder("modernCity", e.target.value)}
                className={textInputClass}
              />
            </Field>
            <Field
              label="保存狀態"
              overridden={isWonderOverridden("preservationStatus")}
              onReset={() => resetWonderField("preservationStatus")}
            >
              <select
                value={wonderValues.preservationStatus}
                onChange={(e) =>
                  setWonder("preservationStatus", e.target.value as WonderFormValues["preservationStatus"])
                }
                className={textInputClass}
              >
                {PRESERVATION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3.5">
            <InlineImageUpload
              nameEn={nameEn}
              type="wonder"
              label="奇觀渲染圖"
              currentSrc={images.wonderRender}
              pathHint={`${nameEn.toLowerCase()}.*`}
            />
            <InlineImageUpload
              nameEn={nameEn}
              type="real_wonder"
              label="現存樣貌照片"
              currentSrc={images.realWonder}
              pathHint={`real_wonders/${nameEn.toLowerCase()}.*`}
            />
          </div>

          <div className="mt-3.5">
            <LockedCard
              title="奇觀歷史文章"
              note={
                lockedWonderArticle.exists
                  ? "這篇文章有章節結構、文繞圖與來源引用，不適合放進通用文字框編輯。要修改請直接編輯原始檔。"
                  : "這個文明還沒有奇觀歷史文章。新增請直接建立原始檔，暫不支援在後台建立長文。"
              }
              snippet={lockedWonderArticle.snippet}
              pathParts={["content/wonders/", `${nameEn.toLowerCase()}.md`, ""]}
            />
          </div>
        </FieldCard>

        <div className="sticky bottom-4 flex items-center gap-2.5 rounded-xl border border-[#dcd6c8] bg-white p-3.5 shadow-[0_-4px_14px_rgba(0,0,0,0.06)]">
          <span className="mr-auto text-xs text-[#75705f]">
            {status === "saving" && "儲存中…"}
            {status === "saved" && !hasChanges && <b className="text-[#3f8a5c]">已儲存</b>}
            {status === "error" && <b className="text-[#b3453d]">儲存失敗，請確認開發伺服器是否還在執行</b>}
            {status === "idle" && (hasChanges ? "有未儲存的變更" : "尚未變更")}
          </span>
          <button
            type="button"
            onClick={handleCancel}
            disabled={!hasChanges || status === "saving"}
            className="rounded-lg border border-[#dcd6c8] bg-white px-4 py-2 text-xs font-bold text-[#332c1f] disabled:opacity-40"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || status === "saving"}
            className="rounded-lg bg-[#8b6635] px-5 py-2 text-xs font-bold text-white disabled:opacity-40"
          >
            {status === "saving" ? "儲存中…" : "儲存變更"}
          </button>
        </div>
      </div>
    </div>
  );
}
