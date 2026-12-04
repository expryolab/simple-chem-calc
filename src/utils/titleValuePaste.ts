import type { ClipboardEvent } from "react";
import type {
  UseFieldArrayAppend,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import {
  parseClipboardTable,
  toTitleValueRows,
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

      const rows = toTitleValueRows(table, column, options);
      const current = getValues("inputs");
      const toAppend: TitleValueFormValues["inputs"] = [];

      rows.forEach((row, i) => {
        const target = startIndex + i;
        if (target < current.length) {
          if (row.title !== undefined)
            setValue(`inputs.${target}.inputTitle`, row.title, { shouldDirty: true });
          if (row.value !== undefined)
            setValue(`inputs.${target}.inputValue`, row.value, { shouldDirty: true });
        } else {
          toAppend.push({ inputTitle: row.title ?? "", inputValue: row.value ?? "" });
        }
      });
      if (toAppend.length > 0) append(toAppend);
    };
}
