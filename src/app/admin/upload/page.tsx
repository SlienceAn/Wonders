import { notFound } from "next/navigation";
import { civs, getCivBySlug, slugify } from "@/lib/civs";
import UploadForm from "@/components/UploadForm";
import DescOverrideForm from "@/components/DescOverrideForm";

export const metadata = {
  robots: { index: false, follow: false },
};

export default function UploadPage() {
  // 僅限本機開發模式使用，正式建置／部署一律 404
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const civOptions = civs
    .map((civ) => ({ nameZh: civ.nameZh, nameEn: civ.nameEn }))
    .sort((a, b) => a.nameEn.localeCompare(b.nameEn));

  // 簡介欄位帶入目前值（含既有覆寫），編輯表單選到某文明時才有東西可以預先顯示
  const descOptions = civOptions.map((civ) => ({
    ...civ,
    desc: getCivBySlug(slugify(civ.nameEn))?.desc ?? "",
  }));

  return (
    <div className="min-h-screen bg-parchment p-6 md:p-10">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-1 font-serif-tc text-2xl font-bold text-brown">
          圖片上傳後台
        </h1>
        <p className="mb-6 text-sm text-brown-soft">
          僅限本機開發環境使用，上傳後會自動改檔名並存到對應資料夾。
        </p>
        <UploadForm civs={civOptions} />

        <h2 className="mb-1 mt-10 font-serif-tc text-xl font-bold text-brown">
          文明簡介編輯
        </h2>
        <p className="mb-6 text-sm text-brown-soft">
          修改後存成本機覆寫檔，不會動到 civs.ts 原始碼。
        </p>
        <DescOverrideForm civs={descOptions} />
      </div>
    </div>
  );
}
