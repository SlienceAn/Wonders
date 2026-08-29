import Link from "next/link";
import { monasteryGroups } from "@/lib/monasteries";
import MonasteryCard from "@/components/MonasteryCard";

export const metadata = {
  title: "修道院總覽",
};

export default function MonasteriesPage() {
  return (
    <div className="min-h-screen bg-parchment p-4 md:p-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <Link
          href="/"
          className="flex w-fit items-center gap-1.5 text-xs text-brown-soft transition-colors hover:text-brown"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden
          >
            <path d="M12 4 6 10l6 6" />
          </svg>
          返回文明總覽
        </Link>

        <header className="border-y-8 border-double border-gold-dark bg-white px-4 py-3 md:px-8 md:py-5">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="font-serif-tc text-xl font-bold tracking-widest text-brown md:text-2xl lg:text-3xl">
              修道院總覽
            </h1>
            <p className="text-xs italic tracking-wide text-brown-soft md:text-sm">
              AoE II Monastery Architecture Sets
            </p>
          </div>
        </header>

        <p className="text-center text-xs text-brown-soft/70">
          目前整理出 {monasteryGroups.length} 組修道院建築模組，各組所屬文明尚在比對整理中
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {monasteryGroups.map((group) => (
            <MonasteryCard key={group.id} group={group} />
          ))}
        </div>
      </div>
    </div>
  );
}
