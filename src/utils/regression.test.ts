import { describe, expect, test } from "vitest";
import {
  inverseEstimate,
  limitOfDetection,
  limitOfQuantitation,
  linearRegression,
  type LinearFit,
  type Point,
} from "./regression";

/** 吸光度のダミーデータ（手計算: a = 0.198, b = 0.008, SSres = 2.8e-4） */
const STANDARDS: Point[] = [
  { x: 0, y: 0.01 },
  { x: 1, y: 0.21 },
  { x: 2, y: 0.39 },
  { x: 3, y: 0.61 },
  { x: 4, y: 0.8 },
];

const fitOf = (points: Point[], throughOrigin: boolean): LinearFit => {
  const result = linearRegression(points, throughOrigin);
  if (!result.ok) throw new Error(result.error);
  return result.fit;
};

describe("linearRegression（切片あり）", () => {
  test("傾き・切片・R²・残差標準偏差を求める", () => {
    const fit = fitOf(STANDARDS, false);
    expect(fit.slope).toBeCloseTo(0.198, 10);
    expect(fit.intercept).toBeCloseTo(0.008, 10);
    // R² = 1 - SSres / SStot = 1 - 0.00028 / 0.39232
    expect(fit.rSquared).toBeCloseTo(1 - 0.00028 / 0.39232, 10);
    // σ = √(SSres / (n - 2))
    expect(fit.residualSd).toBeCloseTo(Math.sqrt(0.00028 / 3), 10);
    expect(fit.n).toBe(5);
    expect(fit.throughOrigin).toBe(false);
  });

  test("直線上の点なら R² = 1、σ = 0", () => {
    const fit = fitOf(
      [
        { x: 1, y: 3 },
        { x: 2, y: 5 },
        { x: 3, y: 7 },
      ],
      false,
    );
    expect(fit.slope).toBeCloseTo(2, 10);
    expect(fit.intercept).toBeCloseTo(1, 10);
    expect(fit.rSquared).toBeCloseTo(1, 10);
    expect(fit.residualSd).toBeCloseTo(0, 10);
  });

  test("負の傾きも計算できる", () => {
    const fit = fitOf(
      [
        { x: 0, y: 10 },
        { x: 1, y: 8 },
        { x: 2, y: 6 },
      ],
      false,
    );
    expect(fit.slope).toBeCloseTo(-2, 10);
    expect(fit.intercept).toBeCloseTo(10, 10);
  });

  test("2点以下はエラー", () => {
    expect(linearRegression(STANDARDS.slice(0, 2), false)).toEqual({
      ok: false,
      error: "標準液は3点以上入力してください。",
    });
  });

  test("濃度がすべて同じならエラー", () => {
    expect(
      linearRegression(
        [
          { x: 1, y: 0.1 },
          { x: 1, y: 0.2 },
          { x: 1, y: 0.3 },
        ],
        false,
      ),
    ).toEqual({ ok: false, error: "濃度がすべて同じ値のため計算できません。" });
  });

  test("傾きが0ならエラー", () => {
    expect(
      linearRegression(
        [
          { x: 1, y: 0.5 },
          { x: 2, y: 0.5 },
          { x: 3, y: 0.5 },
        ],
        false,
      ),
    ).toEqual({
      ok: false,
      error: "傾きが0のため濃度を逆算できません。応答値を確認してください。",
    });
  });
});

describe("linearRegression（原点通過）", () => {
  test("傾き = Σxy / Σx²、切片 0、R² は Σy² 基準", () => {
    const fit = fitOf(STANDARDS, true);
    const sxy = 0 + 0.21 + 0.78 + 1.83 + 3.2;
    const slope = sxy / 30;
    expect(fit.slope).toBeCloseTo(slope, 10);
    expect(fit.intercept).toBe(0);

    const ssRes = STANDARDS.reduce((s, p) => s + (p.y - slope * p.x) ** 2, 0);
    const sumY2 = STANDARDS.reduce((s, p) => s + p.y ** 2, 0);
    expect(fit.rSquared).toBeCloseTo(1 - ssRes / sumY2, 10);
    // σ = √(SSres / (n - 1))
    expect(fit.residualSd).toBeCloseTo(Math.sqrt(ssRes / 4), 10);
    expect(fit.throughOrigin).toBe(true);
  });

  test("2点から計算できる", () => {
    const fit = fitOf(
      [
        { x: 1, y: 2 },
        { x: 2, y: 4 },
      ],
      true,
    );
    expect(fit.slope).toBeCloseTo(2, 10);
    expect(fit.rSquared).toBeCloseTo(1, 10);
    expect(fit.residualSd).toBeCloseTo(0, 10);
  });

  test("1点はエラー", () => {
    expect(linearRegression([{ x: 1, y: 2 }], true)).toEqual({
      ok: false,
      error: "標準液は2点以上入力してください。",
    });
  });

  test("濃度がすべて0ならエラー", () => {
    expect(
      linearRegression(
        [
          { x: 0, y: 0.1 },
          { x: 0, y: 0.2 },
        ],
        true,
      ),
    ).toEqual({ ok: false, error: "濃度がすべて0のため計算できません。" });
  });
});

describe("inverseEstimate", () => {
  test("x = (y - b) / a で濃度を逆算する", () => {
    const fit = fitOf(STANDARDS, false);
    expect(inverseEstimate(fit, 0.5)).toBeCloseTo((0.5 - 0.008) / 0.198, 10);
    // 切片と同じ応答値なら濃度 0
    expect(inverseEstimate(fit, fit.intercept)).toBeCloseTo(0, 10);
  });
});

describe("LOD / LOQ", () => {
  test("LOD = 3.3σ / a、LOQ = 10σ / a", () => {
    const fit = fitOf(STANDARDS, false);
    const sd = Math.sqrt(0.00028 / 3);
    expect(limitOfDetection(fit)).toBeCloseTo((3.3 * sd) / 0.198, 10);
    expect(limitOfQuantitation(fit)).toBeCloseTo((10 * sd) / 0.198, 10);
  });

  test("傾きが負でも正の値になる", () => {
    const fit = fitOf(
      [
        { x: 0, y: 10 },
        { x: 1, y: 8.1 },
        { x: 2, y: 5.9 },
      ],
      false,
    );
    expect(fit.slope).toBeLessThan(0);
    expect(limitOfDetection(fit)).toBeGreaterThan(0);
    expect(limitOfQuantitation(fit)).toBeGreaterThan(0);
  });
});
