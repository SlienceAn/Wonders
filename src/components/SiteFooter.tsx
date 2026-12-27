// 非官方聲明與資料來源——現況完全沒有頁尾，這塊屬於法律（商標歸屬）與資料倫理
// （標明內容出處）問題，不是視覺裝飾，所以不管哪一頁都要看得到，加在根 layout。
export default function SiteFooter() {
  return (
    <footer className="font-sans-tc border-t border-border-gold bg-parchment-panel px-4 py-6 text-center text-xs text-brown-soft sm:px-6">
      <p>
        本站為非官方粉絲作品，與 Microsoft、Forgotten Empires
        及世紀帝國系列無任何關聯；Age of Empires、Age of Empires II
        為 Microsoft Corporation 之商標。
      </p>
      <p className="mt-1">
        資料來源：
        <a
          href="https://ageofempires.fandom.com/wiki/Age_of_Empires_II:Portal"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-brown"
        >
          Age of Empires Series Wiki
        </a>
        、
        <a
          href="https://zh.wikipedia.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-brown"
        >
          維基百科
        </a>
        （內容採 CC BY-SA 授權）。
      </p>
    </footer>
  );
}
