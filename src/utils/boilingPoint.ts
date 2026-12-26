/** 海面の標準気圧 (hPa) */
export const SEA_LEVEL_HPA = 1013.25;

/** 国際標準大気 (ISA) の対流圏の定数 */
const SEA_LEVEL_TEMP_K = 288.15;
const LAPSE_RATE_K_PER_M = 0.0065;
const ISA_EXPONENT = 5.25588;

/** 水の Antoine 定数（mmHg・℃、1〜100 ℃ で有効） */
const ANTOINE = { A: 8.07131, B: 1730.63, C: 233.426 } as const;
const HPA_PER_MMHG = 1.333224;

/** 入力を受け付ける範囲 */
export const ALTITUDE_RANGE = { min: -1000, max: 10000 } as const;
export const PRESSURE_RANGE = { min: 300, max: 1100 } as const;

/** 標高 (m) → 標準大気での気圧 (hPa) */
export const pressureAtAltitude = (altitudeM: number): number =>
  SEA_LEVEL_HPA *
  (1 - (LAPSE_RATE_K_PER_M * altitudeM) / SEA_LEVEL_TEMP_K) ** ISA_EXPONENT;

/** 気圧 (hPa) → 標準大気でその気圧になる標高 (m) */
export const altitudeAtPressure = (pressureHpa: number): number =>
  (SEA_LEVEL_TEMP_K / LAPSE_RATE_K_PER_M) *
  (1 - (pressureHpa / SEA_LEVEL_HPA) ** (1 / ISA_EXPONENT));

/** 気圧 (hPa) → 水の沸点 (℃)。Antoine 式を温度について解いたもの */
export const waterBoilingPoint = (pressureHpa: number): number => {
  const mmHg = pressureHpa / HPA_PER_MMHG;
  return ANTOINE.B / (ANTOINE.A - Math.log10(mmHg)) - ANTOINE.C;
};

/** 標高 (m) → 水の沸点 (℃) */
export const boilingPointAtAltitude = (altitudeM: number): number =>
  waterBoilingPoint(pressureAtAltitude(altitudeM));

export type Landmark = {
  name: string;
  altitudeM: number;
};

/** グラフに表示する有名地点（標高は概数） */
export const LANDMARKS: Landmark[] = [
  { name: "死海の湖面", altitudeM: -430 },
  { name: "海面", altitudeM: 0 },
  { name: "軽井沢", altitudeM: 1000 },
  { name: "富士山五合目", altitudeM: 2305 },
  { name: "富士山頂", altitudeM: 3776 },
  { name: "モンブラン", altitudeM: 4806 },
  { name: "キリマンジャロ", altitudeM: 5895 },
  { name: "エベレスト", altitudeM: 8849 },
];
