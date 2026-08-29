"use client";

import Link from "next/link";
import Image from "next/image";
import FadeImage from "@/components/FadeImage";
import { useIsVisited } from "@/lib/visited";

type Props = {
  href: string;
  iconSrc: string | null;
  icon: string;
  nameZh: string;
  nameEn: string;
  civType: string;
  watermarkSrc: string | null;
};

export default function CivCard({
  href,
  iconSrc,
  icon,
  nameZh,
  nameEn,
  civType,
  watermarkSrc,
}: Props) {
  const visited = useIsVisited(nameEn);

  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-gold bg-white p-5 shadow-sm transition-colors duration-300 ease-out hover:border-gold-dark hover:bg-brown hover:shadow-lg"
    >
      {watermarkSrc && (
        <div className="absolute right-[-35px] top-3 z-10 flex h-[150px] w-[150px] items-center justify-center opacity-60 transition-opacity duration-300 ease-out group-hover:opacity-30 md:h-[200px] md:w-[200px]">
          <div className="relative h-full w-full">
            <Image
              src={watermarkSrc}
              alt=""
              fill
              className="object-contain"
              sizes="(max-width: 768px) 150px, 200px"
            />
          </div>
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="relative h-16 w-16 shrink-0">
          {iconSrc ? (
            <FadeImage
              src={iconSrc}
              alt={`${nameZh} ${nameEn}`}
              fill
              className="object-contain"
              sizes="64px"
            />
          ) : (
            <span className="text-5xl">{icon}</span>
          )}
        </div>
        <span className="mt-1 text-right text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
          {civType}
        </span>
      </div>

      {visited && (
        <span className="relative z-10 mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">
          🐾 已到訪
        </span>
      )}

      <div
        className={`mb-4 relative z-10 flex flex-wrap items-baseline font-bold gap-x-1.5 pr-11 ${visited ? "mt-2" : "mt-4"}`}
      >
        <span className="font-serif-tc text-lg font-bold text-brown transition-colors duration-300 ease-out group-hover:text-white">
          {nameZh}
        </span>
        <span className="text-sm text-brown-soft transition-colors duration-300 ease-out group-hover:text-white/70">
          {nameEn}
        </span>
      </div>
    </Link>
  );
}
