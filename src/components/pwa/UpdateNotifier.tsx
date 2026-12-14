"use client";

import { useEffect, useState } from "react";
import * as Toast from "@radix-ui/react-toast";
import { useSerwist } from "@serwist/turbopack/react";

/** 開きっぱなしのときに更新を確認する間隔（1日） */
const UPDATE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

/**
 * 新しいバージョンの Service Worker が待機状態になったら通知を出し、
 * ユーザーが「更新」を押したときだけ切り替えて再読み込みする。
 */
export function UpdateNotifier() {
  const { serwist } = useSerwist();
  const [open, setOpen] = useState<boolean>(false);
  const [updating, setUpdating] = useState<boolean>(false);

  useEffect(() => {
    if (!serwist) return;

    const onWaiting = () => setOpen(true);
    serwist.addEventListener("waiting", onWaiting);

    // リスナー登録より前から新しいバージョンが待機していた場合にも通知する
    void navigator.serviceWorker.getRegistration().then((registration) => {
      if (registration?.waiting && navigator.serviceWorker.controller) setOpen(true);
    });

    // ホーム画面のアプリは開いたままになりやすいので、前面に戻ったときと定期的に更新を確認する
    const checkForUpdate = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        void serwist.update();
      }
    };
    document.addEventListener("visibilitychange", checkForUpdate);
    const timer = window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS);

    return () => {
      serwist.removeEventListener("waiting", onWaiting);
      document.removeEventListener("visibilitychange", checkForUpdate);
      window.clearInterval(timer);
    };
  }, [serwist]);

  const applyUpdate = () => {
    if (!serwist) return;
    setUpdating(true);
    serwist.addEventListener("controlling", () => window.location.reload());
    serwist.messageSkipWaiting();
  };

  return (
    <Toast.Provider swipeDirection="down" duration={Infinity}>
      <Toast.Root
        open={open}
        onOpenChange={setOpen}
        className="flex items-center gap-4 rounded-lg bg-zinc-800 px-4 py-3 text-sm text-white shadow-lg"
      >
        <Toast.Description className="flex-1">新しいバージョンがあります</Toast.Description>
        <Toast.Action altText="更新して再読み込み" asChild>
          <button
            type="button"
            onClick={applyUpdate}
            disabled={updating}
            className="rounded-md bg-orange-400 px-3 py-1.5 font-medium text-zinc-900 hover:bg-orange-300 disabled:opacity-50"
          >
            {updating ? "更新中…" : "更新"}
          </button>
        </Toast.Action>
        <Toast.Close aria-label="閉じる" className="text-zinc-300 hover:text-white">
          ✕
        </Toast.Close>
      </Toast.Root>
      <Toast.Viewport className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 outline-none" />
    </Toast.Provider>
  );
}
