export type MonasteryGroup = {
  id: string;
  styleName: string;
  /** 共用此修道院模組的文明（nameEn），資料尚待整理時留空 */
  civs: string[];
};

// 17 組修道院建築模組，civs 尚待實際比對填入
export const monasteryGroups: MonasteryGroup[] = Array.from(
  { length: 17 },
  (_, i) => ({
    id: `group-${i + 1}`,
    styleName: `修道院模組 ${i + 1}`,
    civs: [],
  }),
);
