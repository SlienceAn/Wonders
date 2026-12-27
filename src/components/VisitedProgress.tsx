// 標題列的「已到訪」進度。環形進度：弧長就是到訪比例，數字直接放在環中央（桌機／手機
// 共用同一種畫法），靠 title/aria-label 補上完整的「已到訪 X/Y」說明，不在列上另外佔一塊文字。
// tone 配合所在底色：light（淺色羊皮紙底）用深棕色環，dark（深色底）用白色環。
export default function VisitedProgress({
  visited,
  total,
  tone = "dark",
}: {
  visited: number;
  total: number;
  tone?: "light" | "dark";
}) {
  const ratio = total > 0 ? visited / total : 0;
  const radius = 15.5;
  const circumference = 2 * Math.PI * radius;
  const trackClass = tone === "light" ? "stroke-gold-light" : "stroke-white/35";
  const fillClass = tone === "light" ? "stroke-gold-dark" : "stroke-white";
  const textClass = tone === "light" ? "fill-brown" : "fill-white";

  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10"
      title={`已到訪 ${visited}／${total} 個文明`}
      aria-label={`已到訪 ${visited} 個文明，共 ${total} 個`}
    >
      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden>
        <circle cx="18" cy="18" r={radius} fill="none" className={trackClass} strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          className={fillClass}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          transform="rotate(-90 18 18)"
        />
        <text x="18" y="22.5" textAnchor="middle" fontSize="13" fontWeight="700" className={textClass}>
          {visited}
        </text>
      </svg>
    </span>
  );
}
