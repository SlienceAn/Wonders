import type { Metadata } from "next";
import MonasteryTopBar from "@/components/MonasteryTopBar";
import MonasteryIndexRow from "@/components/MonasteryIndexRow";
import { getMonasteryGroups } from "@/lib/monasteries";

export const metadata: Metadata = {
  title: "修道院索引",
  description: "世紀帝國 II 決定版的 17 款修道院模型，各自取材自一棟真實建築。",
};

export default async function MonasteryIndexPage() {
  const groups = await getMonasteryGroups();

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      <MonasteryTopBar showIndexLink={false} />

      <div className="shrink-0 px-4 pb-2 pt-6 text-center sm:px-8">
        <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
          修道院總覽
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          AoE II 決定版的 {groups.length} 款修道院模型，各自取材自一棟真實建築
        </p>
      </div>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-12 pt-6 sm:px-6">
        {/* 不用格狀卡片，改成髮線分隔的索引清單。lg 以上用 CSS 多欄把 17 列
            依序切成左右兩段（不是逐列交錯），17 列在桌機不用捲太長；
            平板以下退回單欄，避免欄寬被壓縮到擠壓長建築名。 */}
        <div className="columns-1 lg:columns-2 lg:gap-x-12">
          {groups.map((group, index) => (
            <MonasteryIndexRow key={group.id} group={group} index={index} />
          ))}
        </div>
      </main>
    </div>
  );
}
