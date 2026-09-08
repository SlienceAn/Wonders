import type { Metadata } from "next";
import MonasteryTopBar from "@/components/MonasteryTopBar";
import MonasteryIndexCard from "@/components/MonasteryIndexCard";
import { getMonasteryGroups } from "@/lib/monasteries";

export const metadata: Metadata = {
  title: "修道院建築風格索引",
  description: "世紀帝國 II 的 17 種修道院建築風格，依共用文明數排序。",
};

export default async function MonasteryIndexPage() {
  const groups = await getMonasteryGroups();
  const shared = groups.filter((group) => group.civs.length > 1);
  const exclusive = groups.filter((group) => group.civs.length <= 1);

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      <MonasteryTopBar showIndexLink={false} />

      <div className="shrink-0 px-4 pb-2 pt-6 text-center sm:px-8">
        <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
          修道院總覽
        </h1>
        <p className="mt-1 text-xs italic tracking-wide text-brown-soft md:text-sm">
          AoE II Monastery Architecture Sets · 共 {groups.length} 種風格
        </p>
      </div>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-12 pt-4 sm:px-6">
        <div className="flex flex-col gap-10">
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
              <h2 className="font-serif-tc text-xl font-black text-brown">共用建築風格</h2>
              <span className="shrink-0 text-xs text-brown-soft">依共用文明數量排序</span>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {shared.map((group) => (
                <MonasteryIndexCard key={group.id} group={group} />
              ))}
            </div>
          </section>

          {exclusive.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between gap-3 border-b-2 border-border-gold pb-2.5">
                <h2 className="font-serif-tc text-xl font-black text-brown">文明限定建築</h2>
                <span className="shrink-0 text-xs text-brown-soft">全遊戲僅此一家</span>
              </div>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {exclusive.map((group) => (
                  <MonasteryIndexCard key={group.id} group={group} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
