import { describe, expect, test } from "vitest";
import { computeL18Anova, L18, levelCountOf } from "./anova";

/**
 * ダミーデータ：水準ごとの効果を足し合わせただけの、ばらつきのない応答。
 * y = 50 + A[C1] + B[C2] + C[C3] + 割り当てない効果[C8]
 *   A（2水準）: -2, +2       → SS = 9ラン × (4 + 4)     = 72
 *   B（3水準）: -3, 0, +3    → SS = 6ラン × (9 + 0 + 9) = 108
 *   C（3水準）: +1, -2, +1   → SS = 6ラン × (1 + 4 + 1) = 36（谷型）
 *   C8（割り当てない）: -1, 0, +1 → SS = 6 × 2 = 12 が誤差に入る
 * 直交表なので各効果の平方和は互いに混ざらず、全体平方和は 72 + 108 + 36 + 12 = 228。
 */
const A = [-2, 2];
const B = [-3, 0, 3];
const C = [1, -2, 1];
const HIDDEN = [-1, 0, 1];
const RESULTS = L18.map(
  (row) => 50 + A[row[0] - 1] + B[row[1] - 1] + C[row[2] - 1] + HIDDEN[row[7] - 1],
);
const FACTORS = [
  { name: "撹拌", column: 0 },
  { name: "温度", column: 1 },
  { name: "時間", column: 2 },
];

const DIGITS = 6;

describe("L18直交表", () => {
  test("18ラン × 8列", () => {
    expect(L18).toHaveLength(18);
    expect(L18.every((row) => row.length === 8)).toBe(true);
  });

  test("C1 は水準1・2が9回ずつ、C2〜C8 は水準1・2・3が6回ずつ現れる", () => {
    for (let col = 0; col < 8; col++) {
      const n = levelCountOf(col);
      for (let level = 1; level <= n; level++) {
        expect(L18.filter((row) => row[col] === level)).toHaveLength(18 / n);
      }
      expect(L18.every((row) => row[col] >= 1 && row[col] <= n)).toBe(true);
    }
  });

  test("任意の2列で水準の組み合わせがすべて同じ回数ずつ現れる（直交性）", () => {
    for (let a = 0; a < 8; a++) {
      for (let b = a + 1; b < 8; b++) {
        const combos = levelCountOf(a) * levelCountOf(b);
        const counts = new Map<string, number>();
        for (const row of L18) {
          const key = `${row[a]}-${row[b]}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        expect(counts.size).toBe(combos);
        expect([...counts.values()].every((c) => c === 18 / combos)).toBe(true);
      }
    }
  });
});

describe("computeL18Anova: 効果を足し合わせたダミーデータ", () => {
  const anova = computeL18Anova(RESULTS, FACTORS)!;
  const byName = (name: string) => anova.factorEffects.find((f) => f.name === name)!;

  test("全体平均・全体平方和・自由度", () => {
    expect(anova.grandMean).toBeCloseTo(50, DIGITS);
    expect(anova.totalSS).toBeCloseTo(228, DIGITS);
    expect(anova.totalDf).toBe(17);
  });

  test.each([
    // [因子, 水準別平均, 平方和, 自由度]
    ["撹拌", [48, 52], 72, 1],
    ["温度", [47, 50, 53], 108, 2],
    ["時間", [51, 48, 51], 36, 2],
  ])("%s の水準別平均・平方和・自由度", (name, means, ss, df) => {
    const f = byName(name as string);
    expect(f.means).toHaveLength((means as number[]).length);
    (means as number[]).forEach((m, i) => expect(f.means[i]).toBeCloseTo(m, DIGITS));
    expect(f.ss).toBeCloseTo(ss as number, DIGITS);
    expect(f.df).toBe(df);
    expect(f.ms).toBeCloseTo((ss as number) / (df as number), DIGITS);
    expect(f.contribution).toBeCloseTo(((ss as number) / 228) * 100, DIGITS);
  });

  test("割り当てていない列の効果は誤差に入る", () => {
    expect(anova.errorSS).toBeCloseTo(12, DIGITS);
    expect(anova.errorDf).toBe(17 - 5);
    expect(anova.errorMs).toBeCloseTo(1, DIGITS);
    expect(anova.errorContribution).toBeCloseTo((12 / 228) * 100, DIGITS);
  });
});

describe("computeL18Anova: その他", () => {
  test("8列すべてに割り当てても誤差の自由度は2残る", () => {
    const all = Array.from({ length: 8 }, (_, c) => ({ name: `F${c}`, column: c }));
    const anova = computeL18Anova(RESULTS, all)!;
    expect(anova.errorDf).toBe(2);
    expect(anova.errorSS).toBeCloseTo(0, DIGITS);
  });

  test("結果がすべて同じなら寄与率は NaN", () => {
    const anova = computeL18Anova(Array(18).fill(10), FACTORS)!;
    expect(anova.totalSS).toBe(0);
    expect(anova.factorEffects[0].contribution).toBeNaN();
  });

  test.each([
    ["結果が足りない", RESULTS.slice(0, 17), FACTORS],
    ["未入力のランがある", [...RESULTS.slice(0, 17), null], FACTORS],
    ["因子が0個", RESULTS, []],
    ["列が範囲外", RESULTS, [{ name: "X", column: 8 }]],
    ["列が重複", RESULTS, [{ name: "X", column: 1 }, { name: "Y", column: 1 }]],
  ])("%s ときは null", (_, results, factors) => {
    expect(computeL18Anova(results as (number | null)[], factors)).toBeNull();
  });
});
