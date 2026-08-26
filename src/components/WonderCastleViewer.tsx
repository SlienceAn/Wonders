"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  wonderSrc: string | null;
  castleSrc: string | null;
  nameZh: string;
  nameEn: string;
  icon: string;
  navSlot?: React.ReactNode;
};

export default function WonderCastleViewer({
  wonderSrc,
  castleSrc,
  nameZh,
  nameEn,
  icon,
  navSlot,
}: Props) {
  const [tab, setTab] = useState<"wonder" | "castle">(
    wonderSrc ? "wonder" : "castle",
  );
  const activeSrc = tab === "wonder" ? wonderSrc : castleSrc;
  const showTabs = Boolean(wonderSrc && castleSrc);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {showTabs && (
            <>
              <button
                type="button"
                onClick={() => setTab("wonder")}
                className={`rounded px-4 py-1.5 text-sm font-medium transition-colors ${
                  tab === "wonder"
                    ? "bg-gold-dark text-white"
                    : "border border-border-gold bg-white text-brown-soft hover:bg-parchment-panel"
                }`}
              >
                奇觀
              </button>
              <button
                type="button"
                onClick={() => setTab("castle")}
                className={`rounded px-4 py-1.5 text-sm font-medium transition-colors ${
                  tab === "castle"
                    ? "bg-gold-dark text-white"
                    : "border border-border-gold bg-white text-brown-soft hover:bg-parchment-panel"
                }`}
              >
                城堡
              </button>
            </>
          )}
        </div>
        {navSlot}
      </div>
      <div className="relative flex aspect-[4/3] max-h-[320px] items-center justify-center bg-transparent sm:max-h-[420px] md:max-h-[520px]">
        {activeSrc ? (
          <Image
            key={activeSrc}
            src={activeSrc}
            alt={`${nameZh} ${nameEn} ${tab === "wonder" ? "奇觀" : "城堡"}`}
            fill
            className="object-contain"
            sizes="(min-width: 1024px) 60vw, 100vw"
            priority
          />
        ) : (
          <span className="text-8xl sm:text-9xl md:text-[10rem]">{icon}</span>
        )}
      </div>
    </div>
  );
}
