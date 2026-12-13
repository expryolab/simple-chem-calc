"use client";

import React, { type ClipboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  isNumericCell,
  normalizeNumberCell,
  parseClipboardTable,
} from "@/utils/clipboardTable";

export type RunResult = number | null;

/**
 * Excel 等からコピーした結果の列を startIndex の Run から下へ流し込む。
 * - 複数列なら最後の列を結果とみなす（「Run・結果」の2列など）
 * - 数値でない行（見出しなど）は読み飛ばす
 * - ラン数を超えた分は捨てる
 * 単一セルの貼り付けなら null を返す（通常の貼り付けに任せる）。
 */
export function pasteRunResults(
  prev: RunResult[],
  startIndex: number,
  text: string,
): RunResult[] | null {
  const table = parseClipboardTable(text);
  if (!table) return null;
  const values = table
    .map((row) => row[row.length - 1] ?? "")
    .filter((cell) => isNumericCell(cell))
    .map((cell) => parseFloat(normalizeNumberCell(cell)));
  const next = [...prev];
  values.forEach((v, i) => {
    if (startIndex + i < next.length) next[startIndex + i] = v;
  });
  return next;
}

type RunResultsInputProps = {
  /** input の id 接頭辞（例: "l8" → "l8-run-1"） */
  idPrefix: string;
  results: RunResult[];
  onChange: (results: RunResult[]) => void;
  /** 入力欄を並べるグリッドの列数クラス（例: "md:grid-cols-4"） */
  gridClassName?: string;
};

/** 直交表の「実験結果の入力」セクション。貼り付けと値のリセットに対応。 */
export function RunResultsInput({
  idPrefix,
  results,
  onChange,
  gridClassName = "md:grid-cols-3",
}: RunResultsInputProps) {
  const runCount = results.length;

  const setResult = (idx: number, value: string) => {
    const next = [...results];
    next[idx] = value === "" ? null : parseFloat(value);
    onChange(next);
  };

  const handlePaste =
    (startIndex: number) => (e: ClipboardEvent<HTMLInputElement>) => {
      const next = pasteRunResults(
        results,
        startIndex,
        e.clipboardData.getData("text/plain"),
      );
      if (!next) return; // 単一セルは通常の貼り付け
      e.preventDefault();
      onChange(next);
    };

  const reset = () => onChange(Array(runCount).fill(null));

  return (
    <section className="bg-white rounded-2xl shadow p-4">
      <h2 className="font-semibold">実験結果の入力</h2>
      <p className="text-xs text-gray-500 mt-2">
        各実験ランの結果（応答値）を入力してください。Excel・Googleスプレッドシートで結果の列（縦{runCount}セル）をコピーし、Run 1 の欄に貼り付けるとまとめて入力できます。
      </p>
      <div className={`mt-4 grid grid-cols-1 gap-3 ${gridClassName}`}>
        {results.map((result, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <label
              htmlFor={`${idPrefix}-run-${idx + 1}`}
              className="text-sm font-medium w-16 shrink-0"
            >
              Run {idx + 1}:
            </label>
            <input
              id={`${idPrefix}-run-${idx + 1}`}
              type="number"
              step="any"
              className="min-w-0 flex-1 border rounded-lg px-3 py-2 text-sm"
              value={result ?? ""}
              onChange={(e) => setResult(idx, e.target.value)}
              onPaste={handlePaste(idx)}
              placeholder="結果値"
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-end">
        <Button type="button" variant="danger" textSize="sm" onClick={reset}>
          値をリセット
        </Button>
      </div>
    </section>
  );
}
