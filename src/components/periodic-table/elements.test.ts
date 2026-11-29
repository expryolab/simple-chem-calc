import { describe, expect, test } from "vitest";
import { atomicWeightValue, ELEMENTS, isMassNumber } from "./elements";

const bySymbol = (symbol: string) => {
  const element = ELEMENTS.find((e) => e.symbol === symbol);
  if (!element) throw new Error(`${symbol} がありません`);
  return element;
};

describe("元素データ", () => {
  test("118元素が原子番号順に並び、記号が重複しない", () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach((e, i) => expect(e.number).toBe(i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
  });

  test("表示位置が重複しない", () => {
    const cells = ELEMENTS.map((e) => `${e.row}-${e.column}`);
    expect(new Set(cells).size).toBe(118);
  });

  test("原子量は数値か [質量数]", () => {
    for (const e of ELEMENTS) {
      expect(e.atomicWeight).toMatch(/^(\d+\.\d+|\[\d+\])$/);
    }
  });

  test.each([
    ["H", 1, 1],
    ["He", 1, 18],
    ["B", 2, 13],
    ["Ar", 3, 18],
    ["K", 4, 1],
    ["Zn", 4, 12],
    ["Xe", 5, 18],
    ["Ba", 6, 2],
    ["Hf", 6, 4],
    ["Rn", 6, 18],
    ["Ra", 7, 2],
    ["Rf", 7, 4],
    ["Og", 7, 18],
  ])("%s は第%i周期・%i族", (symbol, period, group) => {
    const e = bySymbol(symbol);
    expect(e.period).toBe(period);
    expect(e.group).toBe(group);
    expect(e.row).toBe(period);
    expect(e.column).toBe(group);
  });

  test("ランタノイド・アクチノイドは別行（3族扱い）に並ぶ", () => {
    expect(bySymbol("La")).toMatchObject({ row: 9, column: 3, group: 3, period: 6 });
    expect(bySymbol("Lu")).toMatchObject({ row: 9, column: 17, period: 6 });
    expect(bySymbol("Ac")).toMatchObject({ row: 10, column: 3, period: 7 });
    expect(bySymbol("Lr")).toMatchObject({ row: 10, column: 17, period: 7 });
    const lanthanoids = ELEMENTS.filter((e) => e.category === "lanthanoid");
    const actinoids = ELEMENTS.filter((e) => e.category === "actinoid");
    expect(lanthanoids.map((e) => e.number)).toEqual(
      Array.from({ length: 15 }, (_, i) => 57 + i),
    );
    expect(actinoids.map((e) => e.number)).toEqual(
      Array.from({ length: 15 }, (_, i) => 89 + i),
    );
  });

  test.each([
    ["H", "nonmetal"],
    ["Na", "alkali-metal"],
    ["Mg", "alkaline-earth-metal"],
    ["Fe", "transition-metal"],
    ["Hg", "transition-metal"],
    ["Al", "post-transition-metal"],
    ["Si", "metalloid"],
    ["Cl", "halogen"],
    ["Ne", "noble-gas"],
  ])("%s の分類は %s", (symbol, category) => {
    expect(bySymbol(symbol).category).toBe(category);
  });

  test("代表的な元素の原子量", () => {
    expect(bySymbol("C").atomicWeight).toBe("12.011");
    expect(bySymbol("O").atomicWeight).toBe("15.999");
    expect(bySymbol("Na").atomicWeight).toBe("22.990");
    expect(bySymbol("Cl").atomicWeight).toBe("35.45");
  });

  test("安定同位体のない元素は質量数として扱い、コピー値は [ ] を外す", () => {
    const tc = bySymbol("Tc");
    expect(isMassNumber(tc)).toBe(true);
    expect(atomicWeightValue(tc)).toBe("97");
    const fe = bySymbol("Fe");
    expect(isMassNumber(fe)).toBe(false);
    expect(atomicWeightValue(fe)).toBe("55.845");
  });
});
