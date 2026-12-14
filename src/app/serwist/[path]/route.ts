import fs from "node:fs";
import path from "node:path";
import { createSerwistRoute } from "@serwist/turbopack";

const APP_DIR = path.join(process.cwd(), "src/app");

/** src/app 配下の page.tsx から全ページの URL を集める（オフラインで全ページを開けるようにする） */
const collectPageUrls = (dir: string, segments: string[] = []): string[] => {
  const urls: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (/^[[_(@]/.test(entry.name) || entry.name === "serwist") continue;
      urls.push(...collectPageUrls(path.join(dir, entry.name), [...segments, entry.name]));
    } else if (entry.name === "page.tsx") {
      urls.push(`/${segments.join("/")}`);
    }
  }
  return urls;
};

/**
 * ビルドごとに変わる値。ページ（HTML）の precache をデプロイのたびに取り直すために使う。
 * BUILD_ID は静的生成より前に書き出されるので、ここで読める。
 */
const getRevision = (): string => {
  try {
    return fs.readFileSync(path.join(process.cwd(), ".next/BUILD_ID"), "utf-8").trim();
  } catch {
    return process.env.VERCEL_DEPLOYMENT_ID ?? "dev";
  }
};

const revision = getRevision();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  useNativeEsbuild: true,
  // 既定のパターンに woff2（Geist / KaTeX フォント）を加え、オフラインでも表示が崩れないようにする
  globPatterns: [
    ".next/static/**/*.{js,css,html,ico,png,jpg,jpeg,gif,svg,webp,json,webmanifest,woff2}",
    "public/**/*",
  ],
  additionalPrecacheEntries: [...collectPageUrls(APP_DIR), "/manifest.webmanifest"].map((url) => ({
    url,
    revision,
  })),
});
