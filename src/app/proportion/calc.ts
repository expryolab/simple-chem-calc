export type ProportionInput = {
  title: string;
  value: number;
};

export type ProportionItem = ProportionInput & {
  /** 合計に対する割合 (%) */
  percent: number;
};

export type ProportionResult = {
  total: number;
  items: ProportionItem[];
};

/** 各項目の値を合計に対する割合(%)に換算する。合計が 0 のときは全項目 0%。 */
export const calcProportions = (inputs: ProportionInput[]): ProportionResult => {
  const total = inputs.reduce((acc, cur) => acc + cur.value, 0);
  const items = inputs.map((item) => ({
    ...item,
    percent: total === 0 ? 0 : (item.value / total) * 100,
  }));
  return { total, items };
};
