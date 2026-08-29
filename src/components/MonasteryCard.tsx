import type { MonasteryGroup } from "@/lib/monasteries";
import FadeImage from "@/components/FadeImage";

const AVATAR_COLORS = [
  "#7a8b6f",
  "#9c5c4a",
  "#4f6f8a",
  "#a3823f",
  "#6b5b8f",
];

export default function MonasteryCard({ group }: { group: MonasteryGroup }) {
  const visibleCivs = group.civs.slice(0, 5);
  const overflow = group.civs.length - visibleCivs.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-border-gold bg-white shadow-sm">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-parchment-panel to-[#f1e6cf]">
        {group.imageSrc ? (
          <FadeImage
            src={group.imageSrc}
            alt={group.styleName}
            fill
            className="object-contain p-4"
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 25vw, 45vw"
          />
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[58%] w-[58%] text-gold-dark opacity-85"
            aria-hidden
          >
            <path d="M12 3v4M9 7h6l2 4H7l2-4Z" />
            <path d="M6 21V11M18 21V11M4 21h16" />
          </svg>
        )}
        <span className="absolute right-2.5 top-2.5 rounded-full bg-gold-dark px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-white shadow-md">
          {group.civs.length > 0 ? `${group.civs.length} 文明共用` : "待歸類"}
        </span>
      </div>

      <div className="p-3.5 pb-4">
        <p className="font-serif-tc text-[15.5px] font-bold text-brown">
          {group.styleName}
        </p>

        {visibleCivs.length > 0 ? (
          <div className="mt-2.5 flex items-center">
            {visibleCivs.map((civ, i) => (
              <div
                key={civ}
                className="-ml-2 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow first:ml-0"
                style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
              >
                {civ.slice(0, 1)}
              </div>
            ))}
            {overflow > 0 && (
              <div className="-ml-2 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-2 border-white bg-parchment-panel text-[10px] font-bold text-brown-soft shadow">
                +{overflow}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-2.5 text-[11px] text-brown-soft/60">
            所屬文明尚未整理
          </p>
        )}
      </div>
    </div>
  );
}
