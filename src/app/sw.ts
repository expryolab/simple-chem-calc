/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // 新しいバージョンは待機させ、ユーザーが通知の「更新」を押したときに切り替える
  skipWaiting: false,
  clientsClaim: true,
  // true だとオンライン時に precache より先にネットワークの HTML を使ってしまい、
  // 「更新」を押す前に新旧バージョンが混ざるため無効にする
  navigationPreload: false,
  runtimeCaching: defaultCache,
});

serwist.addEventListeners();
