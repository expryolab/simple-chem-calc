export type PhrInput = {
  title: string;
  value: number;
};

export type PhrItem = {
  title: string;
  /** 基準を 100 としたときの重量部 */
  phr: number;
  /** 全体（基準＋全項目）に対する割合 (%) */
  percent: number;
};

export type PhrResult = {
  baseTitle: string;
  /** 全体に対する基準の割合 (%) */
  basePercent: number;
  items: PhrItem[];
};

export type PhrCalc =
  | { ok: true; result: PhrResult }
  | { ok: false; error: string };

/** 基準の項目名・数量（入力文字列のまま）と各項目の数量から phr と割合を求める */
export const calcPhr = (
  baseTitle: string,
  baseValue: string,
  inputs: PhrInput[],
): PhrCalc => {
  if (baseTitle.trim() === "" || baseValue.trim() === "") {
    return { ok: false, error: "基準の項目名と数量を入力してください。" };
  }

  const base = Number(baseValue);
  if (Number.isNaN(base) || base === 0) {
    return {
      ok: false,
      error: "基準の数量には0以外の数値を入力してください。",
    };
  }

  const total = base + inputs.reduce((acc, cur) => acc + cur.value, 0);
  const items = inputs.map((item) => ({
    title: item.title,
    phr: (item.value / base) * 100,
    percent: (item.value / total) * 100,
  }));

  return {
    ok: true,
    result: { baseTitle, basePercent: (base / total) * 100, items },
  };
};
