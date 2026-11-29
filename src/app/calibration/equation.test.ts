import { describe, expect, test } from "vitest";
import type { LinearFit } from "@/utils/regression";
import { formatEquation } from "./equation";

const fit = (
  slope: number,
  intercept: number,
  throughOrigin = false,
): LinearFit => ({
  slope,
  intercept,
  rSquared: 1,
  residualSd: 0,
  n: 3,
  throughOrigin,
});

describe("formatEquation", () => {
  test("切片が正なら + を付ける", () => {
    expect(formatEquation(fit(0.198, 0.008))).toBe("y = 0.198x + 0.008");
  });

  test("切片が負なら - に置き換え、絶対値を表示する", () => {
    expect(formatEquation(fit(0.2, -0.02))).toBe("y = 0.2x - 0.02");
  });

  test("切片が0なら + 0 を表示する", () => {
    expect(formatEquation(fit(2, 0))).toBe("y = 2x + 0");
  });

  test("原点通過なら切片を省く", () => {
    expect(formatEquation(fit(0.2007, 0, true))).toBe("y = 0.2007x");
  });

  test("傾きが負でもそのまま表示する", () => {
    expect(formatEquation(fit(-2, 10))).toBe("y = -2x + 10");
  });
});
