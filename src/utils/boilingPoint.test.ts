import { describe, expect, test } from "vitest";
import {
  altitudeAtPressure,
  boilingPointAtAltitude,
  pressureAtAltitude,
  SEA_LEVEL_HPA,
  waterBoilingPoint,
} from "./boilingPoint";

describe("pressureAtAltitude", () => {
  test("海面では標準気圧", () => {
    expect(pressureAtAltitude(0)).toBeCloseTo(SEA_LEVEL_HPA, 6);
  });

  test("富士山頂 (3776 m) は約 635 hPa", () => {
    expect(pressureAtAltitude(3776)).toBeCloseTo(634.6, 0);
  });

  test("海面より低い場所では標準気圧より高い", () => {
    expect(pressureAtAltitude(-430)).toBeGreaterThan(SEA_LEVEL_HPA);
  });
});

describe("altitudeAtPressure", () => {
  test("pressureAtAltitude の逆関数になっている", () => {
    for (const h of [-500, 0, 1000, 3776, 8849]) {
      expect(altitudeAtPressure(pressureAtAltitude(h))).toBeCloseTo(h, 6);
    }
  });
});

describe("waterBoilingPoint", () => {
  test("1 気圧で 100 ℃", () => {
    expect(waterBoilingPoint(SEA_LEVEL_HPA)).toBeCloseTo(100, 1);
  });

  test("気圧が低いほど沸点が下がる", () => {
    expect(waterBoilingPoint(900)).toBeLessThan(waterBoilingPoint(1000));
  });
});

describe("boilingPointAtAltitude", () => {
  test("富士山頂は約 87 ℃", () => {
    expect(boilingPointAtAltitude(3776)).toBeCloseTo(87.4, 0);
  });

  test("エベレスト山頂は約 70 ℃", () => {
    expect(boilingPointAtAltitude(8849)).toBeCloseTo(70.3, 0);
  });
});
