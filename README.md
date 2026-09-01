# Wonders

《世紀帝國 II：決定版》文明圖鑑網站——收錄全部文明的「奇觀歷史」與「遊戲資訊」兩種視角，
讓玩家除了查文明加成、獨特單位／科技，也能認識每個奇觀背後的真實歷史建築、城堡原型考據等內容。

- **奇觀歷史**：奇觀所在地地圖、現存樣貌照片、完整的建築史文章（或簡介）。
- **遊戲資訊**：城堡圖片、遊戲預覽圖／原型建築樣貌、浮水印圖示、文明圖徽、獨特單位／科技、
  文明加成、團隊加成等資料，資料源自遊戲內文明介紹面板與 Age of Empires Series Wiki。

## 技術棧

- [Next.js 16](https://nextjs.org)（App Router、Turbopack）
- React 19、TypeScript
- Tailwind CSS v4
- [Sharp](https://sharp.pixelplumbing.com) 處理圖片資產
- [react-simple-maps](https://www.react-simple-maps.io) 繪製奇觀所在地地圖

## 開始開發

```bash
pnpm install
pnpm dev
```

打開 [http://localhost:3000](http://localhost:3000) 查看結果。

其他指令：

```bash
pnpm build            # 正式建置
pnpm start            # 啟動正式伺服器
pnpm lint             # ESLint 檢查
pnpm optimize-images  # 批次優化 public/images 下的圖片資產
```

## 專案結構

```
src/app/civs/[slug]/     文明詳細頁（奇觀歷史／遊戲資訊切換）
src/app/(home)/          首頁：文明卡片總覽
src/app/admin/upload/    圖片上傳後台
src/components/          共用元件（DetailViewSwitch、WonderMap、CivCard…）
src/lib/                 資料層：civs.ts（文明資料）、wonders.ts（奇觀資料）、
                          wonderLocations.ts（座標）、wonderArticle.ts（文章載入）
content/wonders/          各奇觀的建築史文章（Markdown）
public/images/civs/       文明圖示、城堡圖片、浮水印等圖片資產
```

## 資料查證

查證 AoE2 相關資料（文明加成、獨有單位／科技、建築風格、歷史考據等）以
[Age of Empires Series Wiki](https://ageofempires.fandom.com/wiki/Age_of_Empires_II:Portal)
為優先來源，細節見 `CLAUDE.md`。

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
