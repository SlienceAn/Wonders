// 上傳頁面用的圖片類型清單，前後端共用（不含 fs，client component 可安全 import）
export const UPLOAD_TYPES = [
  { value: "wonder", label: "奇觀照片（遊戲奇觀渲染圖）" },
  { value: "castle", label: "城堡圖片（遊戲城堡渲染圖）" },
  { value: "official_preview", label: "遊戲預覽圖（官方預覽畫面）" },
  { value: "castle_prototype", label: "城堡原型建築照片" },
  { value: "icon", label: "文明圖徽" },
  { value: "unique_unit", label: "獨特單位圖示" },
  { value: "watermark", label: "浮水印圖示" },
  { value: "real_wonder", label: "現存奇觀照片" },
] as const;

export type UploadType = (typeof UPLOAD_TYPES)[number]["value"];

export const UPLOAD_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];
