import { describe, expect, test } from "vitest";
import { calcDilution } from "./calc";

describe("calcDilution", () => {
  test("10% 食塩水から 0.9% 生理食塩水を 1000 作る → 原液 90・希釈液 910", () => {
    const calc = calcDilution(1000, 0.9, 10);
    if (!calc.ok) throw new Error(calc.error);
    expect(calc.result.stockVolume).toBeCloseTo(90, 10);
    expect(calc.result.diluentVolume).toBeCloseTo(910, 10);
  });

  test("原液と希釈後が同じ濃度なら希釈液は 0", () => {
    const calc = calcDilution(250, 5, 5);
    if (!calc.ok) throw new Error(calc.error);
    expect(calc.result).toEqual({ stockVolume: 250, diluentVolume: 0 });
  });

  test("原液の濃度が 0 ならエラー", () => {
    expect(calcDilution(100, 0, 0)).toEqual({
      ok: false,
      error: "原液の濃度が0のため計算できません。",
    });
  });

  test("原液が希釈後より薄いならエラー", () => {
    expect(calcDilution(100, 20, 10)).toEqual({
      ok: false,
      error: "原液の濃度が希釈後より低いため計算できません。",
    });
  });

  test("数値でない入力はエラー", () => {
    expect(calcDilution(Number.NaN, 1, 10)).toEqual({
      ok: false,
      error: "数値を入力してください。",
    });
  });
});
