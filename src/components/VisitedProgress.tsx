// 標題列的「已到訪」進度。原本只是一行 12px 的灰字，而且在手機（sm 以下）整個藏起來——
// 但到訪紀錄是全站唯一的個人化狀態，詳細頁的到訪標記與底部固定列都在餵它，7/59 這種
// 比例光看數字也感覺不出來。改成環形進度：弧長就是到訪比例，桌機在環旁保留完整文字，
// 手機把數字放進環中央，不再整個消失。
export default function VisitedProgress({
  visited,
  total,
}: {
  visited: number;
  total: number;
}) {
  const ratio = total > 0 ? visited / total : 0;
  const radius = 15.5;
  const circumference = 2 * Math.PI * radius;

  return (
    <span
      className="flex shrink-0 items-center gap-1.5"
      title={`已到訪 ${visited}／${total} 個文明`}
      aria-label={`已到訪 ${visited} 個文明，共 ${total} 個`}
    >
      <svg viewBox="0 0 36 36" className="h-[30px] w-[30px] shrink-0" aria-hidden>
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          className="stroke-parchment-header"
          strokeWidth="4"
        />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          className="stroke-gold-dark"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          transform="rotate(-90 18 18)"
        />
        {/* 手機沒有旁邊的文字，數字放進環裡 */}
        <text
          x="18"
          y="22.5"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          className="fill-brown lg:hidden"
        >
          {visited}
        </text>
      </svg>
      <span className="hidden whitespace-nowrap text-xs font-bold text-brown-soft lg:inline">
        已到訪 <span className="text-[13px] text-brown">{visited}</span>/{total}
      </span>
    </span>
  );
}
