import { describe, expect, test } from "vitest";
import { computeL9Anova, L9 } from "./anova";

/**
 * ダミーデータ：合成反応の収率(%)を上げる条件探し（3水準）
 * C1 温度(60℃/70℃/80℃), C2 反応時間(1h/2h/3h), C3 触媒量(0.5/1/2mol%)、
 * C4 は空き列で誤差（自由度2）。
 * 温度は70℃で最大になる「山型」の効果（2水準では見えない曲がり）を持たせている。
 * 期待値は手計算（水準別平均・平方和）で確認済み。
 */
const FACTORS = ["温度", "反応時間", "触媒量"];
const RESULTS = [62.9, 65.8, 66.3, 71.2, 74.1, 76.7, 67.2, 72.7, 73.1];

/** 浮動小数点の誤差を許容して比較する桁数 */
const DIGITS = 6;

describe("L9直交表", () => {
  test("9ラン × 4列", () => {
    expect(L9).toHaveLength(9);
    expect(L9.every((row) => row.length === 4)).toBe(true);
  });

  test("各列は水準1・2・3が3回ずつ現れる", () => {
    for (let col = 0; col < 4; col++) {
      for (const level of [1, 2, 3]) {
        expect(L9.filter((row) => row[col] === level)).toHaveLength(3);
      }
    }
  });

  test("任意の2列で水準の組み合わせ9通りが1回ずつ現れる（直交性）", () => {
    for (let a = 0; a < 4; a++) {
      for (let b = a + 1; b < 4; b++) {
        const pairs = new Set(L9.map((row) => `${row[a]}${row[b]}`));
        expect(pairs.size).toBe(9);
      }
    }
  });
});

describe("computeL9Anova: 収率のダミーデータ", () => {
  const anova = computeL9Anova(RESULTS, FACTORS)!;
  const byName = (name: string) =>
    anova.factorEffects.find((f) => f.name === name)!;

  test("結果が返る", () => {
    expect(anova).not.toBeNull();
    expect(anova.factorEffects.map((f) => f.name)).toEqual(FACTORS);
  });

  test("全体平均と全体平方和", () => {
    expect(anova.grandMean).toBeCloseTo(70, DIGITS);
    expect(anova.totalSS).toBeCloseTo(169.62, DIGITS);
  });

  test.each([
    // [因子, [水準1・2・3の平均], 平方和]
    ["温度", [65.0, 74.0, 71.0], 126.0],
    ["反応時間", [201.3 / 3, 212.6 / 3, 216.1 / 3], 39.886667],
    ["触媒量", [212.3 / 3, 210.1 / 3, 207.6 / 3], 3.686667],
  ] as const)("%s の水準別平均・平方和", (name, means, ss) => {
    const f = byName(name);
    f.means.forEach((m, i) => expect(m).toBeCloseTo(means[i], DIGITS));
    expect(f.ss).toBeCloseTo(ss, 5);
    expect(f.df).toBe(2);
    expect(f.ms).toBeCloseTo(ss / 2, 5);
  });

  test("平方和は 3 × Σ(水準平均 - 全体平均)^2", () => {
    for (const f of anova.factorEffects) {
      const expected = f.means.reduce(
        (sum, m) => sum + 3 * (m - anova.grandMean) ** 2,
        0,
      );
      expect(f.ss).toBeCloseTo(expected, DIGITS);
    }
  });

  test("温度は70℃（水準2）で最大になる山型の効果", () => {
    const [m60, m70, m80] = byName("温度").means;
    expect(m70).toBeGreaterThan(m60);
    expect(m70).toBeGreaterThan(m80);
  });

  test("寄与率は温度 > 反応時間 > 触媒量", () => {
    const order = [...anova.factorEffects]
      .sort((a, b) => b.contribution - a.contribution)
      .map((f) => f.name);
    expect(order).toEqual(["温度", "反応時間", "触媒量"]);
    expect(byName("温度").contribution).toBeCloseTo(
      (126 / 169.62) * 100,
      DIGITS,
    );
  });

  test("誤差：自由度2、平方和 = 全体 - 因子合計", () => {
    expect(anova.errorDf).toBe(2);
    expect(anova.errorSS).toBeCloseTo(0.046667, 5);
    expect(anova.errorMs).toBeCloseTo(0.023333, 5);
    expect(anova.errorContribution).toBeCloseTo(
      (anova.errorSS / 169.62) * 100,
      DIGITS,
    );
  });

  test("因子と誤差の寄与率を足すと100%", () => {
    const sum =
      anova.factorEffects.reduce((s, f) => s + f.contribution, 0) +
      anova.errorContribution;
    expect(sum).toBeCloseTo(100, DIGITS);
  });
});

describe("computeL9Anova: 入力が不完全・特殊なケース", () => {
  test("結果が1つでも未入力なら null", () => {
    const partial = [...RESULTS.slice(0, 8), null];
    expect(computeL9Anova(partial, FACTORS)).toBeNull();
  });

  test("因子が0個、または5個以上なら null", () => {
    expect(computeL9Anova(RESULTS, [])).toBeNull();
    expect(computeL9Anova(RESULTS, ["A", "B", "C", "D", "E"])).toBeNull();
  });

  test("1因子なら誤差の自由度は6", () => {
    const anova = computeL9Anova(RESULTS, ["温度"])!;
    expect(anova.errorDf).toBe(6);
    expect(anova.errorSS).toBeCloseTo(169.62 - 126, DIGITS);
  });

  test("4因子（全列使用）なら誤差の自由度は0、誤差平方和もほぼ0", () => {
    const anova = computeL9Anova(RESULTS, [...FACTORS, "空き列"])!;
    expect(anova.errorDf).toBe(0);
    expect(anova.errorMs).toBe(0);
    expect(anova.errorSS).toBeCloseTo(0, DIGITS);
    // 3因子のときの誤差が、そのまま4列目の平方和になる
    expect(anova.factorEffects[3].ss).toBeCloseTo(0.046667, 5);
  });

  test("結果がすべて同じ値なら平方和は0、寄与率は計算できない(NaN)", () => {
    const anova = computeL9Anova(Array(9).fill(50), FACTORS)!;
    expect(anova.totalSS).toBe(0);
    expect(anova.factorEffects.every((f) => f.ss === 0)).toBe(true);
    expect(
      anova.factorEffects.every((f) => Number.isNaN(f.contribution)),
    ).toBe(true);
    expect(Number.isNaN(anova.errorContribution)).toBe(true);
  });
});
