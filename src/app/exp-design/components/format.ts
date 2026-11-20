/** 寄与率の表示。結果がすべて同じ値（全体平方和0）のときは計算できないので「-」 */
export const formatContribution = (value: number): string =>
  Number.isFinite(value) ? `${value.toFixed(2)}%` : "-";
