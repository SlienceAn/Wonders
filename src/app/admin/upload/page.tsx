import { notFound } from "next/navigation";
import { civs } from "@/lib/civs";
import UploadForm from "@/components/UploadForm";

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
      </div>
    </div>
  );
}
