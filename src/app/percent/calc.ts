import { toGrams, type Unit } from "@/utils/chemistry";

export type MassPercentResult = {
  /** 質量パーセント濃度 (%) */
  percent: number;
  /** 同じ濃度を ppm で表した値 */
  ppm: number;
};

/**
 * 質量パーセント濃度 = 溶質 ÷ (溶質 + 溶媒) × 100。
 * 溶液の質量が 0（溶質・溶媒ともに 0）のときは計算できないので null。
 */
export const calcMassPercent = (
  solute: number,
  soluteUnit: Unit,
  solvent: number,
  solventUnit: Unit,
): MassPercentResult | null => {
  const soluteG = toGrams(solute, soluteUnit);
  const solutionG = soluteG + toGrams(solvent, solventUnit);
  if (solutionG === 0) return null;

  const percent = (soluteG / solutionG) * 100;
  return { percent, ppm: percent * 10000 };
};
