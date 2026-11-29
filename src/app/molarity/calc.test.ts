import { describe, expect, test } from "vitest";
import { calcMolarity } from "./calc";

describe("calcMolarity", () => {
  test("NaCl 5.85 g（分子量 58.44）を 1000 mL に溶かすと約 0.1 mol/L", () => {
    const calc = calcMolarity(5.85, 58.44, 1000);
    if (!calc.ok) throw new Error(calc.error);
    expect(calc.molarConcentration).toBeCloseTo(5.85 / 58.44, 10);
  });

  test("溶液量は mL で受け取り L に換算する（250 mL なら4倍の濃度）", () => {
    const calc = calcMolarity(5.85, 58.44, 250);
    if (!calc.ok) throw new Error(calc.error);
    expect(calc.molarConcentration).toBeCloseTo((5.85 / 58.44) * 4, 10);
  });

  test("分子量・溶液量が 0 ならそれぞれのエラー", () => {
    expect(calcMolarity(5.85, 0, 1000)).toEqual({
      ok: false,
      error: "分子量が0のため計算できません。",
    });
    expect(calcMolarity(5.85, 58.44, 0)).toEqual({
      ok: false,
      error: "溶液量が0のため計算できません。",
    });
  });

  test("数値でない入力はエラー", () => {
    expect(calcMolarity(Number.NaN, 58.44, 1000)).toEqual({
      ok: false,
      error: "数値を入力してください。",
    });
  });
});
