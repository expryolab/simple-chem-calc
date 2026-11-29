import { describe, expect, test } from "vitest";
import { calcPhr } from "./calc";

/** ダミーデータ：ゴム配合。天然ゴム 250 g を基準(=100)にする */
const INPUTS = [
  { title: "カーボンブラック", value: 125 },
  { title: "硫黄", value: 5 },
  { title: "ステアリン酸", value: 2.5 },
];

describe("calcPhr", () => {
  test("基準 250 に対する phr と、全体 382.5 に対する割合を求める", () => {
    const calc = calcPhr("天然ゴム", "250", INPUTS);
    if (!calc.ok) throw new Error(calc.error);

    expect(calc.result.baseTitle).toBe("天然ゴム");
    expect(calc.result.items.map((i) => i.phr)).toEqual([50, 2, 1]);
    expect(calc.result.basePercent).toBeCloseTo((250 / 382.5) * 100, 10);
    expect(calc.result.items[0].percent).toBeCloseTo((125 / 382.5) * 100, 10);
  });

  test("基準と全項目の割合を足すと 100%", () => {
    const calc = calcPhr("天然ゴム", "250", INPUTS);
    if (!calc.ok) throw new Error(calc.error);

    const sum =
      calc.result.basePercent +
      calc.result.items.reduce((acc, i) => acc + i.percent, 0);
    expect(sum).toBeCloseTo(100, 10);
  });

  test("基準の項目名・数量が空ならエラー", () => {
    expect(calcPhr(" ", "250", INPUTS)).toEqual({
      ok: false,
      error: "基準の項目名と数量を入力してください。",
    });
    expect(calcPhr("天然ゴム", "", INPUTS).ok).toBe(false);
  });

  test("基準の数量が 0 や数値でないならエラー", () => {
    const expected = {
      ok: false,
      error: "基準の数量には0以外の数値を入力してください。",
    };
    expect(calcPhr("天然ゴム", "0", INPUTS)).toEqual(expected);
    expect(calcPhr("天然ゴム", "abc", INPUTS)).toEqual(expected);
  });
});
