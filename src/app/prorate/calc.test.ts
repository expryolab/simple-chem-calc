import { describe, expect, test } from "vitest";
import { calcAmounts } from "./calc";

describe("calcAmounts", () => {
  test("希望合計量 500 を 70 / 25 / 5% に配分する", () => {
    const result = calcAmounts(500, [
      { title: "水", percent: 70 },
      { title: "エタノール", percent: 25 },
      { title: "グリセリン", percent: 5 },
    ]);
    expect(result.desiredTotal).toBe(500);
    expect(result.items.map((i) => i.amount)).toEqual([350, 125, 25]);
  });

  test("割合の合計が 100% でなくてもそのまま掛ける", () => {
    const result = calcAmounts(200, [
      { title: "A", percent: 10 },
      { title: "B", percent: 20 },
    ]);
    expect(result.items.map((i) => i.amount)).toEqual([20, 40]);
  });

  test("希望合計量が NaN のときは 0 として扱う", () => {
    const result = calcAmounts(Number.NaN, [{ title: "A", percent: 50 }]);
    expect(result.desiredTotal).toBe(0);
    expect(result.items[0].amount).toBe(0);
  });
});
