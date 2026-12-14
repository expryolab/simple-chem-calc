import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";
import packageJson from "./package.json";

/**
 * package.json の version（semver: 0.1.5）を利用者向けの表記（v0.01.05）にする。
 * semver は先頭ゼロを許さないため、ゼロ埋めは表示のときだけ行う。
 */
const formatDisplayVersion = (version: string): string => {
  const [major, minor, patch] = version.split(".");
  return `v${major}.${minor.padStart(2, "0")}.${patch.padStart(2, "0")}`;
};

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // 「このサイトについて」でバージョンを表示するため、ビルド時に埋め込む
  env: {
    APP_VERSION: formatDisplayVersion(packageJson.version),
  },
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    return [
      {
        // Service Worker 本体は常に最新を取りに行かせる（更新検知のため）
        source: "/serwist/:path*",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
    ];
  },
};

export default withSerwist(nextConfig);
