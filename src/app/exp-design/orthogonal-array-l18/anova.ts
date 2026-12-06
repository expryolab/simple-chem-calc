/** 水準(1/2/3)。C1 列だけは 1/2 の2水準 */
export type Level = 1 | 2 | 3;

/**
 * L18(2^1 × 3^7) 直交表 — 行: 18 ラン、列: C1..C8。
 * C1 は2水準、C2〜C8 は3水準。
 */
export const L18: readonly (readonly Level[])[] = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 2, 2, 2, 2, 2, 2],
  [1, 1, 3, 3, 3, 3, 3, 3],
  [1, 2, 1, 1, 2, 2, 3, 3],
  [1, 2, 2, 2, 3, 3, 1, 1],
  [1, 2, 3, 3, 1, 1, 2, 2],
  [1, 3, 1, 2, 1, 3, 2, 3],
  [1, 3, 2, 3, 2, 1, 3, 1],
  [1, 3, 3, 1, 3, 2, 1, 2],
  [2, 1, 1, 3, 3, 2, 2, 1],
  [2, 1, 2, 1, 1, 3, 3, 2],
  [2, 1, 3, 2, 2, 1, 1, 3],
  [2, 2, 1, 2, 3, 1, 3, 2],
  [2, 2, 2, 3, 1, 2, 1, 3],
  [2, 2, 3, 1, 2, 3, 2, 1],
  [2, 3, 1, 3, 2, 3, 1, 2],
  [2, 3, 2, 1, 3, 1, 2, 3],
  [2, 3, 3, 2, 1, 2, 3, 1],
] as const;

export const L18_RUN_COUNT = 18;
/** 2水準の列（C1）の数 */
export const L18_TWO_LEVEL_COLUMNS = 1;
/** 3水準の列（C2〜C8）の数 */
export const L18_THREE_LEVEL_COLUMNS = 7;

/** 列番号（0始まり）の水準数。C1 だけ2水準 */
export const levelCountOf = (column: number): 2 | 3 => (column === 0 ? 2 : 3);

export type L18FactorInput = {
  name: string;
  /** 割り当てる列（0 = C1, 1 = C2, ... 7 = C8） */
  column: number;
};

export type L18FactorAnova = {
  name: string;
  column: number;
  /** 平方和 */
  ss: number;
  /** 自由度（2水準は1、3水準は2） */
  df: number;
  /** 平均平方 */
  ms: number;
  /** 水準1, 水準2(, 水準3) の平均 */
  means: number[];
  /** 寄与率(%)。全体平方和が0のときは NaN */
  contribution: number;
};

export type L18Anova = {
  factorEffects: L18FactorAnova[];
  totalSS: number;
  /** 全体の自由度（18 - 1 = 17） */
  totalDf: number;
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
 * L18直交表（主効果のみ）の分散分析。
 * 結果が18ラン分そろっていない、因子が0個、列が範囲外・重複しているときは null。
 * 8列すべてを使っても誤差の自由度は 17 - (1 + 2×7) = 2 残る。
 */
export const computeL18Anova = (
  results: readonly (number | null)[],
  factors: readonly L18FactorInput[],
): L18Anova | null => {
  if (results.length !== L18_RUN_COUNT) return null;
  if (factors.length === 0) return null;
  const columns = factors.map((f) => f.column);
  if (columns.some((c) => !Number.isInteger(c) || c < 0 || c >= L18[0].length)) {
    return null;
  }
  if (new Set(columns).size !== columns.length) return null;
  if (results.some((r) => r === null || Number.isNaN(r))) return null;
  const values = results as number[];

  const grandMean = mean(values);
  const totalSS = values.reduce((sum, v) => sum + (v - grandMean) ** 2, 0);
  const totalDf = L18_RUN_COUNT - 1;

  const factorEffects = factors.map(({ name, column }): L18FactorAnova => {
    const levelCount = levelCountOf(column);
    // この列の水準ごとにランの結果を振り分ける（2水準は各9ラン、3水準は各6ラン）
    const byLevel: number[][] = Array.from({ length: levelCount }, () => []);
    L18.forEach((row, runIdx) => {
      byLevel[row[column] - 1].push(values[runIdx]);
    });

    const means = byLevel.map(mean);
    const ss = byLevel.reduce(
      (sum, runs, i) => sum + runs.length * (means[i] - grandMean) ** 2,
      0,
    );
    const df = levelCount - 1;

    return {
      name,
      column,
      ss,
      df,
      ms: ss / df,
      means,
      contribution: (ss / totalSS) * 100,
    };
  });

  const factorSS = factorEffects.reduce((sum, f) => sum + f.ss, 0);
  const factorDf = factorEffects.reduce((sum, f) => sum + f.df, 0);
  const errorSS = totalSS - factorSS;
  const errorDf = totalDf - factorDf;
  const errorMs = errorDf > 0 ? errorSS / errorDf : 0;

  return {
    factorEffects,
    totalSS,
    totalDf,
    errorSS,
    errorDf,
    errorMs,
    errorContribution: (errorSS / totalSS) * 100,
    grandMean,
  };
};
