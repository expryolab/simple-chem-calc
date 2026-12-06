import type { ClipboardEvent } from "react";
import type {
  UseFieldArrayAppend,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import {
  parseClipboardTable,
  toTitleValueRows,
  writePastedRows,
  type NumberCellOptions,
} from "./clipboardTable";

/** 「項目・値」の行を inputs 配列で持つフォームの形。 */
export type TitleValueFormValues = {
  inputs: { inputTitle: string; inputValue: string }[];
};

type Params = {
  getValues: UseFormGetValues<TitleValueFormValues>;
  setValue: UseFormSetValue<TitleValueFormValues>;
  append: UseFieldArrayAppend<TitleValueFormValues, "inputs">;
} & NumberCellOptions;

/**
 * Excel・Google スプレッドシートからコピーした複数セルを、
 * フォーカス行から下へ上書きで流し込む onPaste ハンドラを作る。
 * 単一セルの貼り付けは通常どおりブラウザに任せる。
 */
export function createTitleValuePasteHandler({
  getValues,
  setValue,
  append,
  ...options
}: Params) {
  return (startIndex: number, column: "title" | "value") =>
    (e: ClipboardEvent<HTMLInputElement>) => {
      const table = parseClipboardTable(e.clipboardData.getData("text/plain"));
      if (!table) return;
      e.preventDefault();

      writePastedRows(
        toTitleValueRows(table, column, options),
        startIndex,
        getValues("inputs").length,
        (index, row) => {
          if (row.title !== undefined)
            setValue(`inputs.${index}.inputTitle`, row.title, { shouldDirty: true });
          if (row.value !== undefined)
            setValue(`inputs.${index}.inputValue`, row.value, { shouldDirty: true });
        },
        (rows) =>
          append(
            rows.map((row) => ({ inputTitle: row.title ?? "", inputValue: row.value ?? "" })),
          ),
      );
    };
}
