"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  wonderSrc: string | null;
  castleSrc: string | null;
  nameZh: string;
  nameEn: string;
  icon: string;
  iconTrivia?: string;
  navSlot?: React.ReactNode;
};

export default function WonderCastleViewer({
  wonderSrc,
  castleSrc,
  nameZh,
  nameEn,
  icon,
  iconTrivia,
  navSlot,
}: Props) {
  const [tab, setTab] = useState<"wonder" | "castle">(
    wonderSrc ? "wonder" : "castle",
  );
  const activeSrc = tab === "wonder" ? wonderSrc : castleSrc;
  const showTabs = Boolean(wonderSrc && castleSrc);

  return (
    <div className="flex h-full flex-col gap-2 xl:justify-center">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex">
          {showTabs && (
            <div className="relative inline-flex rounded-full border border-border-gold bg-white p-1">
              <span
                className={`absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-full bg-gold-dark transition-transform duration-200 ease-out ${
                  tab === "wonder" ? "translate-x-0" : "translate-x-full"
                }`}
                style={{ left: "0.25rem" }}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => setTab("wonder")}
                className={`relative z-10 rounded-full px-5 py-1.5 text-sm font-medium transition-colors ${
                  tab === "wonder" ? "text-white" : "text-brown-soft"
                }`}
              >
                奇觀
              </button>
              <button
                type="button"
                onClick={() => setTab("castle")}
                className={`relative z-10 rounded-full px-5 py-1.5 text-sm font-medium transition-colors ${
                  tab === "castle" ? "text-white" : "text-brown-soft"
                }`}
              >
                城堡
              </button>
            </div>
          )}
        </div>
        {navSlot}
      </div>
      <div className="relative flex aspect-[4/3] max-h-[220px] min-h-0 flex-1 items-center justify-center bg-transparent sm:max-h-[280px] md:max-h-[320px] xl:flex-none xl:max-h-[280px]">
        {wonderSrc && (
          <Image
            src={wonderSrc}
            alt={`${nameZh} ${nameEn} 奇觀`}
            fill
            className={`object-contain object-center transition-opacity duration-300 ease-out ${
              tab === "wonder" ? "opacity-100" : "opacity-0"
            }`}
            sizes="(min-width: 1024px) 60vw, 100vw"
            priority
          />
        )}
        {castleSrc && (
          <Image
            src={castleSrc}
            alt={`${nameZh} ${nameEn} 城堡`}
            fill
            className={`object-contain object-center transition-opacity duration-300 ease-out ${
              tab === "castle" ? "opacity-100" : "opacity-0"
            }`}
            sizes="(min-width: 1024px) 60vw, 100vw"
          />
        )}
        {!activeSrc && (
          <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
        )}
      </div>
      {iconTrivia && (
        <div className="flex shrink-0 items-start gap-2 rounded-lg border border-border-gold bg-white px-3 py-2">
          <span aria-hidden className="mt-0.5 shrink-0 text-sm">
            💡
          </span>
          <p className="text-xs leading-relaxed text-brown-soft sm:text-sm">
            <span className="mr-1 font-semibold text-brown">小知識：</span>
            {iconTrivia}
          </p>
        </div>
      )}
    </div>
  );
}
