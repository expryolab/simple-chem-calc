import { formatSignificant } from "@/utils/chemistry";
import type { LinearFit } from "@/utils/regression";

/**
 * 回帰式を "y = ax + b" の形の文字列にする（切片の符号を整え、原点通過なら切片を省く）。
 * KaTeX の数式とグラフの aria-label の両方で使う。
 */
export const formatEquation = (fit: LinearFit): string => {
  const a = formatSignificant(fit.slope);
  if (fit.throughOrigin) return `y = ${a}x`;
  const sign = fit.intercept < 0 ? "-" : "+";
  return `y = ${a}x ${sign} ${formatSignificant(Math.abs(fit.intercept))}`;
};
