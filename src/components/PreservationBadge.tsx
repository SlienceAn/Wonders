import type { PreservationStatus } from "@/lib/wonders";

const STATUS_CONFIG: Record<
  PreservationStatus,
  { label: string; filled: number; color: string }
> = {
  intact: { label: "完整", filled: 3, color: "#8fd16f" },
  partial: { label: "部分", filled: 2, color: "#e0b34a" },
  gone: { label: "毀損", filled: 1, color: "#c98a6b" },
};

export default function PreservationBadge({
  status,
  onParchment = false,
  inline = false,
  className = "",
}: {
  status: PreservationStatus;
  onParchment?: boolean;
  /** 不疊在圖片上、改成跟在標題文字旁邊的一般行內徽章（不設 absolute 定位） */
  inline?: boolean;
  className?: string;
}) {
  const config = STATUS_CONFIG[status];
  const position = inline ? "" : "absolute left-1.5 top-1.5 ";

  return (
    <div
      className={`${
        onParchment
          ? `${position}flex items-center gap-1 rounded-full border border-border-gold bg-white/85 px-1.5 py-1`
          : `${position}flex items-center gap-1 rounded-full bg-black/60 px-1.5 py-1 backdrop-blur-[1px]`
      } ${className}`}
    >
      <div className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1 w-1.5 rounded-[1px]"
            style={{
              background:
                i < config.filled
                  ? config.color
                  : onParchment
                    ? "rgba(139,102,53,.22)"
                    : "rgba(255,255,255,.35)",
            }}
          />
        ))}
      </div>
      <span
        className={`text-[9px] font-bold ${onParchment ? "text-brown" : "text-white"}`}
      >
        {config.label}
      </span>
    </div>
  );
}
