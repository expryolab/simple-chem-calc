import { describe, expect, test } from "vitest";
import { calcMassPercent } from "./calc";

describe("calcMassPercent", () => {
  test("食塩 10 g を水 90 g に溶かすと 10%（溶質 ÷ 溶液全体）", () => {
    const result = calcMassPercent(10, "g", 90, "g");
    expect(result?.percent).toBeCloseTo(10, 10);
    expect(result?.ppm).toBeCloseTo(100000, 6);
  });

  test("単位が混在していても g にそろえて計算する（500 mg + 99.5 g → 0.5%）", () => {
    const result = calcMassPercent(500, "mg", 99.5, "g");
    expect(result?.percent).toBeCloseTo(0.5, 10);
    expect(result?.ppm).toBeCloseTo(5000, 6);
  });

  test("溶媒が 0 なら溶質だけなので 100%", () => {
    expect(calcMassPercent(5, "g", 0, "g")?.percent).toBe(100);
  });

  test("溶質・溶媒ともに 0 は計算できない", () => {
    expect(calcMassPercent(0, "g", 0, "mg")).toBeNull();
  });
});
