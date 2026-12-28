import { describe, expect, test } from "vitest";
import {
  BMI_CATEGORIES,
  calcBmi,
  findBmiCategory,
  formatBmi,
  formatBoundaryWeight,
  weightAtBmi,
} from "./bmi";

describe("calcBmi", () => {
  test("170 cm・65 kg は約 22.49", () => {
    expect(calcBmi(170, 65)).toBeCloseTo(22.491, 3);
  });

  test("160 cm・64 kg は誤差なくちょうど 25", () => {
    expect(calcBmi(160, 64)).toBe(25);
  });
});

describe("weightAtBmi", () => {
  test("170 cm の標準体重 (BMI 22) は 63.58 kg", () => {
    expect(weightAtBmi(170, 22)).toBeCloseTo(63.58, 6);
  });
});

describe("findBmiCategory", () => {
  test.each([
    [18.49, "低体重（やせ）"],
    [18.5, "普通体重"],
    [24.99, "普通体重"],
    [25, "肥満1度"],
    [30, "肥満2度"],
    [35, "肥満3度"],
    [40, "肥満4度"],
  ])("BMI %s は %s", (bmi, name) => {
    expect(findBmiCategory(bmi).name).toBe(name);
  });
});

describe("表示用の丸め", () => {
  test("BMI は切り捨てるので判定と食い違わない", () => {
    expect(formatBmi(24.98)).toBe("24.9");
    expect(formatBmi(25)).toBe("25.0");
  });

  test("表の境界の体重と、その体重での判定が一致する", () => {
    for (let h = 140; h <= 200; h++) {
      for (const c of BMI_CATEGORIES.slice(1)) {
        const boundary = Number(formatBoundaryWeight(h, c.min));
        const below = Number((boundary - 0.1).toFixed(1));
        expect(calcBmi(h, boundary)).toBeGreaterThanOrEqual(c.min);
        expect(calcBmi(h, below)).toBeLessThan(c.min);
      }
    }
  });
});
