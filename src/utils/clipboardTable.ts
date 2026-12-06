/**
 * Excel / Google Sheets からコピーしたセル範囲（TSV 形式）を扱うユーティリティ。
 * Excel はセルを「列はタブ区切り・行は改行区切り」のテキストとしてクリップボードに入れる。
 */

/**
 * クリップボードのテキストを 2 次元配列に分解する。
 * 単一セル（タブも改行も含まない）の場合は null を返し、通常の貼り付けに任せる。
 * 末尾の空行（Excel は最終行の後ろにも改行を付ける）は無視する。
 */
export function parseClipboardTable(text: string): string[][] | null {
  const lines = text.split(/\r\n|\r|\n/);
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") {
    lines.pop();
  }
  if (lines.length === 0) return null;
  if (lines.length === 1 && !lines[0].includes("\t")) return null;

  return lines.map((line) => line.split("\t").map((cell) => cell.trim()));
}

export type NumberCellOptions = {
  /** true のとき末尾の「%」「％」を外して数値として扱う（% 入力欄向け）。 */
  stripPercent?: boolean;
};

/** 数値セルから桁区切りのカンマと空白（全角含む）を取り除く。 */
export function normalizeNumberCell(
  cell: string,
  { stripPercent = false }: NumberCellOptions = {},
): string {
  const normalized = cell.replace(/[,，\s　]/g, "");
  return stripPercent ? normalized.replace(/[%％]$/, "") : normalized;
}

/** 正規化後のセルが数値として解釈できるか。 */
export function isNumericCell(cell: string, options: NumberCellOptions = {}): boolean {
  const normalized = normalizeNumberCell(cell, options);
  return normalized !== "" && Number.isFinite(Number(normalized));
}

export type PastedRow = { title?: string; value?: string };

/**
 * 「項目・値」形式のフォーム向けに、パース済みの表を行データへ変換する。
 * - 2 列以上: 1 列目を項目、2 列目を値とする（3 列目以降は無視）。
 *   2 列目が数値でない行（見出し行など）は読み飛ばす。
 * - 1 列: フォーカスしている列（title / value）に入れる。
 *   value 列の場合は数値でない行を読み飛ばす。
 */
export function toTitleValueRows(
  table: string[][],
  focusedColumn: "title" | "value",
  options: NumberCellOptions = {},
): PastedRow[] {
  const columnCount = Math.max(...table.map((row) => row.length));

  if (columnCount >= 2) {
    return table
      .filter((row) => isNumericCell(row[1] ?? "", options))
      .map((row) => ({ title: row[0], value: normalizeNumberCell(row[1], options) }));
  }

  if (focusedColumn === "value") {
    return table
      .filter((row) => isNumericCell(row[0], options))
      .map((row) => ({ value: normalizeNumberCell(row[0], options) }));
  }
  return table.map((row) => ({ title: row[0] }));
}

export type PastedPair = { x?: string; y?: string };

/**
 * 「x・y」の 2 列とも数値のフォーム（検量線の標準液など）向けに、パース済みの表を行データへ変換する。
 * - 2 列以上: 1 列目を x、2 列目を y とする。どちらかが数値でない行（見出し行など）は読み飛ばす。
 * - 1 列: フォーカスしている列（x / y）に入れる。数値でない行は読み飛ばす。
 */
export function toNumberPairRows(
  table: string[][],
  focusedColumn: "x" | "y",
  options: NumberCellOptions = {},
): PastedPair[] {
  const columnCount = Math.max(...table.map((row) => row.length));

  if (columnCount >= 2) {
    return table
      .filter((row) => isNumericCell(row[0], options) && isNumericCell(row[1] ?? "", options))
      .map((row) => ({
        x: normalizeNumberCell(row[0], options),
        y: normalizeNumberCell(row[1], options),
      }));
  }

  return table
    .filter((row) => isNumericCell(row[0], options))
    .map((row) => ({ [focusedColumn]: normalizeNumberCell(row[0], options) }));
}

/**
 * 変換済みの行を startIndex から下へ上書きし、既存の行数を超えた分はまとめて追加する。
 * フォームの書き込み方法（setValue / append）は呼び出し側から渡す。
 */
export function writePastedRows<T>(
  rows: T[],
  startIndex: number,
  currentLength: number,
  write: (index: number, row: T) => void,
  appendRows: (rows: T[]) => void,
): void {
  const toAppend: T[] = [];
  rows.forEach((row, i) => {
    const target = startIndex + i;
    if (target < currentLength) write(target, row);
    else toAppend.push(row);
  });
  if (toAppend.length > 0) appendRows(toAppend);
}
