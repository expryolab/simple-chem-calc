/** 水準(1/2/3) */
export type Level3 = 1 | 2 | 3;

/** L9(3^4) 直交表 — 行: 9 ラン、列: C1..C4。値は水準(1/2/3) */
export const L9: readonly (readonly Level3[])[] = [
  [1, 1, 1, 1],
  [1, 2, 2, 2],
  [1, 3, 3, 3],
  [2, 1, 2, 3],
  [2, 2, 3, 1],
  [2, 3, 1, 2],
  [3, 1, 3, 2],
  [3, 2, 1, 3],
  [3, 3, 2, 1],
] as const;

/** L9 の列数（割り当てられる因子は4つまで） */
export const L9_COLUMN_COUNT = 4;

export type L9FactorAnova = {
  name: string;
  /** 平方和 */
  ss: number;
  /** 自由度（3水準なので常に2） */
  df: number;
  /** 平均平方 */
  ms: number;
  /** 水準1・水準2・水準3の平均 */
  means: [number, number, number];
  /** 寄与率(%)。全体平方和が0のときは NaN */
  contribution: number;
};

export type L9Anova = {
  factorEffects: L9FactorAnova[];
  totalSS: number;
  errorSS: number;
  errorDf: number;
  errorMs: number;
  /** 誤差の寄与率(%)。全体平方和が0のときは NaN */
  errorContribution: number;
  grandMean: number;
};

const mean = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * L9直交表（主効果のみ）の分散分析。
 * 因子の並び順がそのまま列 C1, C2, ... に対応する。
 * 結果が9ラン分そろっていない、因子が0個、または5個以上のときは null。
 */
export const computeL9Anova = (
  results: readonly (number | null)[],
  factorNames: readonly string[],
): L9Anova | null => {
  if (results.length !== 9) return null;
  if (factorNames.length === 0 || factorNames.length > L9_COLUMN_COUNT) {
    return null;
  }
  if (results.some((r) => r === null || Number.isNaN(r))) return null;
  const values = results as number[];

  // 全体平均・全体平方和（全体の自由度は8）
  const grandMean = mean(values);
  const totalSS = values.reduce((sum, v) => sum + (v - grandMean) ** 2, 0);

  const factorEffects = factorNames.map((name, colIdx): L9FactorAnova => {
    // この列で水準1・2・3になるランの結果を振り分ける（各3ラン）
    const byLevel: [number[], number[], number[]] = [[], [], []];
    L9.forEach((row, runIdx) => {
      byLevel[row[colIdx] - 1].push(values[runIdx]);
    });

    const means = byLevel.map(mean) as [number, number, number];
    const ss = byLevel.reduce(
      (sum, runs, i) => sum + runs.length * (means[i] - grandMean) ** 2,
      0,
    );
    const df = 2; // 3水準 - 1

    return {
      name,
      ss,
      df,
      ms: ss / df,
      means,
      contribution: (ss / totalSS) * 100,
    };
  });

  // 誤差 = 全体 - 因子の合計
  const factorSS = factorEffects.reduce((sum, f) => sum + f.ss, 0);
  const errorSS = totalSS - factorSS;
  const errorDf = 8 - 2 * factorNames.length;
  const errorMs = errorDf > 0 ? errorSS / errorDf : 0;

  return {
    factorEffects,
    totalSS,
    errorSS,
    errorDf,
    errorMs,
    errorContribution: (errorSS / totalSS) * 100,
    grandMean,
  };
};
