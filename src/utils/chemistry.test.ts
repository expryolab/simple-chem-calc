import { describe, expect, test } from "vitest";
import { formatResult, formatSignificant, toGrams } from "./chemistry";

describe("toGrams", () => {
  test("g はそのまま、mg は 1/1000 にする", () => {
    expect(toGrams(12.5, "g")).toBe(12.5);
    expect(toGrams(500, "mg")).toBe(0.5);
  });
});

describe("formatResult", () => {
  test("1 以上は小数1桁", () => {
    expect(formatResult(12.345)).toBe("12.3");
    expect(formatResult(100000)).toBe("100000.0");
  });

  test("0 は '0'", () => {
    expect(formatResult(0)).toBe("0");
  });

  test("1 未満は有効数字が3桁見える桁数にする（最大6桁）", () => {
    expect(formatResult(0.5)).toBe("0.500");
    expect(formatResult(0.1001)).toBe("0.100");
    expect(formatResult(0.000123)).toBe("0.000123");
    expect(formatResult(0.0000012)).toBe("0.000001");
  });
});

describe("formatSignificant", () => {
  test("有効数字で丸め、末尾の0は落とす", () => {
    expect(formatSignificant(0.123456)).toBe("0.1235");
    expect(formatSignificant(-2.5)).toBe("-2.5");
  });

  test("極端に大きい・小さい値は指数表記", () => {
    expect(formatSignificant(1234567)).toBe("1.235e+6");
    expect(formatSignificant(0.00001234)).toBe("1.234e-5");
  });

  test("0 と非有限値", () => {
    expect(formatSignificant(0)).toBe("0");
    expect(formatSignificant(Number.NaN)).toBe("—");
  });
});
