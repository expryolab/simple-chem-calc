/** 入力を受け付ける範囲 */
export const HEIGHT_RANGE = { min: 100, max: 250 } as const;
export const WEIGHT_RANGE = { min: 20, max: 300 } as const;

/** 標準体重の計算に使う BMI */
export const STANDARD_BMI = 22;

export type BmiCategory = {
  name: string;
  /** この値以上 */
  min: number;
  /** この値未満 */
  max: number;
};

/** 日本肥満学会の判定基準（成人） */
export const BMI_CATEGORIES: BmiCategory[] = [
  { name: "低体重（やせ）", min: 0, max: 18.5 },
  { name: "普通体重", min: 18.5, max: 25 },
  { name: "肥満1度", min: 25, max: 30 },
  { name: "肥満2度", min: 30, max: 35 },
  { name: "肥満3度", min: 35, max: 40 },
  { name: "肥満4度", min: 40, max: Infinity },
];

/** 小数の計算誤差で切り捨て・切り上げが 1 桁ずれるのを防ぐ */
const EPSILON = 1e-9;

/** 身長 (cm) と体重 (kg) → BMI。境界値で誤差が出ないよう m への換算は最後にまとめる */
export const calcBmi = (heightCm: number, weightKg: number): number =>
  (weightKg * 10000) / (heightCm * heightCm);

/** 身長 (cm) でその BMI になる体重 (kg) */
export const weightAtBmi = (heightCm: number, bmi: number): number =>
  (bmi * heightCm * heightCm) / 10000;

export const findBmiCategory = (bmi: number): BmiCategory =>
  BMI_CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ?? BMI_CATEGORIES[0];

/** 24.98 が「25.0 なのに普通体重」と見えないよう、四捨五入せず切り捨てる */
export const formatBmi = (bmi: number): string =>
  (Math.floor(bmi * 10 + EPSILON) / 10).toFixed(1);

/** 判定の下限になる体重。0.1 kg 単位で「この体重以上」が正しくなるよう切り上げる */
export const formatBoundaryWeight = (heightCm: number, bmi: number): string =>
  (Math.ceil(weightAtBmi(heightCm, bmi) * 10 - EPSILON) / 10).toFixed(1);
