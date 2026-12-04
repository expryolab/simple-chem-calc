import { describe, expect, test } from "vitest";
import {
  isNumericCell,
  normalizeNumberCell,
  parseClipboardTable,
  toTitleValueRows,
} from "./clipboardTable";

describe("parseClipboardTable", () => {
  test("単一セルは null（通常の貼り付けに任せる）", () => {
    expect(parseClipboardTable("12.5")).toBeNull();
    expect(parseClipboardTable("12.5\n")).toBeNull();
    expect(parseClipboardTable("")).toBeNull();
  });

  test("タブ・改行区切りを 2 次元配列にし、末尾の空行を無視する", () => {
    expect(parseClipboardTable("水\t12.5\r\nエタノール\t7.5\r\n")).toEqual([
      ["水", "12.5"],
      ["エタノール", "7.5"],
    ]);
  });

  test("1 行だけでもタブを含めば表として扱う", () => {
    expect(parseClipboardTable("水\t12.5")).toEqual([["水", "12.5"]]);
  });

  test("1 列の複数行", () => {
    expect(parseClipboardTable("1\n2\n3")).toEqual([["1"], ["2"], ["3"]]);
  });
});

describe("normalizeNumberCell / isNumericCell", () => {
  test("桁区切りカンマと空白を除去する", () => {
    expect(normalizeNumberCell(" 1,234.5 ")).toBe("1234.5");
    expect(normalizeNumberCell("1　000")).toBe("1000");
  });

  test("数値判定", () => {
    expect(isNumericCell("1,234")).toBe(true);
    expect(isNumericCell("値")).toBe(false);
    expect(isNumericCell("")).toBe(false);
  });
});

describe("toTitleValueRows", () => {
  test("2 列: 項目・値に割り当て、見出し行を読み飛ばす", () => {
    const table = [
      ["成分", "重量(g)"],
      ["水", "1,200"],
      ["塩", "30"],
    ];
    expect(toTitleValueRows(table, "title")).toEqual([
      { title: "水", value: "1200" },
      { title: "塩", value: "30" },
    ]);
  });

  test("3 列以上は 3 列目以降を無視する", () => {
    expect(toTitleValueRows([["水", "10", "メモ"]], "value")).toEqual([
      { title: "水", value: "10" },
    ]);
  });

  test("1 列を値列へ: 数値でない行は読み飛ばす", () => {
    expect(toTitleValueRows([["値"], ["10"], ["20"]], "value")).toEqual([
      { value: "10" },
      { value: "20" },
    ]);
  });

  test("1 列を項目列へ: そのまま入れる", () => {
    expect(toTitleValueRows([["水"], ["塩"]], "title")).toEqual([
      { title: "水" },
      { title: "塩" },
    ]);
  });
});

describe("stripPercent オプション", () => {
  test("末尾の % / ％ を外して数値として扱う", () => {
    expect(isNumericCell("25%", { stripPercent: true })).toBe(true);
    expect(normalizeNumberCell("12.5 ％", { stripPercent: true })).toBe("12.5");
    expect(toTitleValueRows([["水", "60%"], ["成分", "配合率"]], "title", { stripPercent: true })).toEqual([
      { title: "水", value: "60" },
    ]);
  });

  test("指定しなければ % 付きは数値として扱わない", () => {
    expect(isNumericCell("25%")).toBe(false);
  });
});
