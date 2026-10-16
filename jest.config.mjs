import nextJest from "next/jest.js";

// next/jest 會幫忙：用 Next.js 的 SWC 編譯 TS/TSX、mock 掉 CSS 與圖片匯入、
// 載入 .env、忽略 node_modules 與 .next。
const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  // 目前只測 src/lib 的純函式，用 Node 環境就好；之後測 React 元件時再改成 jsdom。
  testEnvironment: "node",
  coverageProvider: "v8",
  // 載入 jest-dom 的畫面 matcher（toBeInTheDocument 等）
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // 對應 tsconfig.json 的 "@/*": ["./src/*"]
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

export default createJestConfig(config);
