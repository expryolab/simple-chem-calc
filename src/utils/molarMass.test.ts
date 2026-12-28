import { describe, expect, test } from "vitest";
import { calcMolarMass, parseFormula } from "./molarMass";

const countsOf = (formula: string): Record<string, number> => {
  const parsed = parseFormula(formula);
  if (!parsed.ok) throw new Error(parsed.error);
  return Object.fromEntries(
    parsed.counts.map((c) => [c.element.symbol, c.count]),
  );
};

const massOf = (formula: string) => {
  const parsed = parseFormula(formula);
  if (!parsed.ok) throw new Error(parsed.error);
  return calcMolarMass(parsed.counts);
};

const errorOf = (formula: string): string => {
  const parsed = parseFormula(formula);
  if (parsed.ok) throw new Error(`${formula} がエラーになりませんでした`);
  return parsed.error;
};

describe("parseFormula", () => {
  test.each([
    ["NaCl", { Na: 1, Cl: 1 }],
    ["H2SO4", { H: 2, S: 1, O: 4 }],
    ["CH3COOH", { C: 2, H: 4, O: 2 }],
    ["C12H22O11", { C: 12, H: 22, O: 11 }],
    ["Ca(OH)2", { Ca: 1, O: 2, H: 2 }],
    ["K4[Fe(CN)6]", { K: 4, Fe: 1, C: 6, N: 6 }],
    ["[Co(NH3)6]2(SO4)3", { Co: 2, N: 12, H: 36, S: 3, O: 12 }],
  ])("%s の元素を数える", (formula, expected) => {
    expect(countsOf(formula)).toEqual(expected);
  });

  test("CO と Co を区別する", () => {
    expect(countsOf("CO")).toEqual({ C: 1, O: 1 });
    expect(countsOf("Co")).toEqual({ Co: 1 });
  });

  test.each(["CuSO4·5H2O", "CuSO4・5H2O", "CuSO4*5H2O", "CuSO4 ⋅ 5 H2O"])(
    "水和物 %s を読み取る",
    (formula) => {
      expect(countsOf(formula)).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    },
  );

  test("半水和物の係数 0.5 と、係数のない一水和物を読み取る", () => {
    expect(countsOf("CaSO4・0.5H2O")).toEqual({ Ca: 1, S: 1, O: 4.5, H: 1 });
    expect(countsOf("Na2CO3・H2O")).toEqual({ Na: 2, C: 1, O: 4, H: 2 });
  });

  test("全角文字と下付き数字を読み取る", () => {
    expect(countsOf("Ｃａ（ＯＨ）２")).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(countsOf("H₂SO₄")).toEqual({ H: 2, S: 1, O: 4 });
  });

  test.each([
    ["Xx2", "「Xx」という元素記号はありません"],
    ["nacl", "1文字目を大文字"],
    ["Ca(OH2", "閉じ括弧「)」がありません"],
    ["CaOH)2", "「)」に対応する開き括弧がありません"],
    ["Ca(OH]2", "「]」に対応する開き括弧がありません"],
    ["Ca()2", "括弧の中が空です"],
    ["H0", "個数に 0 は使えません"],
    ["C100000", "個数は 99999 以下"],
    ["2H2O", "式全体の係数は不要です"],
    ["CuSO4・5", "区切りの後ろに化学式"],
    ["・5H2O", "化学式を入力してください"],
    ["SO4^2-", "電荷は付けずに"],
    ["Na+", "電荷は付けずに"],
    ["H2O!", "「!」は化学式に使えない文字です"],
  ])("%s はエラー", (formula, message) => {
    expect(errorOf(formula)).toContain(message);
  });

  test("CuSO4.5H2O を O が 4.5 個と誤読せず、区切り方を案内する", () => {
    expect(errorOf("CuSO4.5H2O")).toContain("「・」か「*」で区切って");
  });
});

describe("calcMolarMass", () => {
  test.each([
    ["NaCl", 58.44],
    ["H2O", 18.015],
    ["H2SO4", 98.072],
    ["Ca(OH)2", 74.092],
    ["C6H12O6", 180.156],
    ["CuSO4・5H2O", 249.677],
  ])("%s のモル質量", (formula, expected) => {
    expect(massOf(formula).total).toBeCloseTo(expected, 6);
  });

  test("元素ごとの小計と質量%を返す", () => {
    const { rows } = massOf("H2O");
    expect(rows.map((r) => r.element.symbol)).toEqual(["H", "O"]);
    expect(rows[0].mass).toBeCloseTo(2.016, 6);
    expect(rows[0].percent).toBeCloseTo(11.19, 2);
    expect(rows[1].percent).toBeCloseTo(88.81, 2);
  });

  test("質量数で計算した元素を知らせる", () => {
    expect(massOf("NaCl").massNumberElements).toEqual([]);
    const { total, massNumberElements } = massOf("TcO2");
    expect(massNumberElements.map((e) => e.symbol)).toEqual(["Tc"]);
    expect(total).toBeCloseTo(128.998, 6);
  });
});
