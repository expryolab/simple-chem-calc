export type ProrateInput = {
  title: string;
  /** 配合割合 (%) */
  percent: number;
};

export type ProrateItem = ProrateInput & {
  /** 希望合計量に割合を掛けた実量 */
  amount: number;
};

export type ProrateResult = {
  desiredTotal: number;
  items: ProrateItem[];
};

/**
 * 希望合計量と各項目の割合(%)から実量を求める。
 * 希望合計量が数値でない（NaN）ときは 0 として扱う。
 */
export const calcAmounts = (
  desiredTotal: number,
  inputs: ProrateInput[],
): ProrateResult => {
  const total = Number.isNaN(desiredTotal) ? 0 : desiredTotal;
  const items = inputs.map((item) => ({
    ...item,
    amount: (item.percent / 100) * total,
  }));
  return { desiredTotal: total, items };
};
