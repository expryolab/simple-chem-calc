"use client";

import type { ReactNode } from "react";
import { SerwistProvider } from "@serwist/turbopack/react";
import { UpdateNotifier } from "./UpdateNotifier";

type PwaProviderProps = {
  children: ReactNode;
};

export function PwaProvider({ children }: PwaProviderProps) {
  return (
    <SerwistProvider
      swUrl="/serwist/sw.js"
      disable={process.env.NODE_ENV === "development"}
      // オンライン復帰時の自動リロードは入力中の値が消えるので無効にする
      reloadOnOnline={false}
    >
      {children}
      <UpdateNotifier />
    </SerwistProvider>
  );
}
