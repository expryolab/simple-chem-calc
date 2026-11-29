import { describe, expect, test } from "vitest";
import { calcProportions } from "./calc";

describe("calcProportions", () => {
  test("各項目を合計に対する割合にする（12.5 / 7.5 / 5 → 50 / 30 / 20%）", () => {
    const result = calcProportions([
      { title: "水", value: 12.5 },
      { title: "エタノール", value: 7.5 },
      { title: "グリセリン", value: 5 },
    ]);
    expect(result.total).toBe(25);
    expect(result.items.map((i) => i.percent)).toEqual([50, 30, 20]);
    expect(result.items.map((i) => i.title)).toEqual([
      "水",
      "エタノール",
      "グリセリン",
    ]);
  });

  test("割合の合計は 100%", () => {
    const result = calcProportions([
      { title: "A", value: 1 },
      { title: "B", value: 2 },
      { title: "C", value: 4 },
    ]);
    const sum = result.items.reduce((acc, i) => acc + i.percent, 0);
    expect(sum).toBeCloseTo(100, 10);
  });

  test("合計が 0 のときは全項目 0%（0 除算しない）", () => {
    const result = calcProportions([
      { title: "A", value: 0 },
      { title: "B", value: 0 },
    ]);
    expect(result.items.map((i) => i.percent)).toEqual([0, 0]);
  });
});
