"use client";
import { useState } from "react";
import { z } from "zod";

import {
  ALTITUDE_RANGE,
  altitudeAtPressure,
  boilingPointAtAltitude,
  LANDMARKS,
  pressureAtAltitude,
  PRESSURE_RANGE,
  waterBoilingPoint,
} from "@/utils/boilingPoint";
import { BoilingPointChart, type ChartPoint } from "./components/BoilingPointChart";

const inputClass =
  "w-full h-9 border border-gray-900 border-solid rounded-lg text-lg px-2 md:w-48";

const rangedNumber = (min: number, max: number) =>
  z
    .string()
    .regex(/^-?[0-9]+(\.[0-9]+)?$/, "半角数字のみです")
    .transform(Number)
    .refine((n) => n >= min && n <= max, {
      message: `${min} 〜 ${max} の範囲で入力してください`,
    });

const altitudeSchema = rangedNumber(ALTITUDE_RANGE.min, ALTITUDE_RANGE.max);
const pressureSchema = rangedNumber(PRESSURE_RANGE.min, PRESSURE_RANGE.max);

type Parsed = { value: number | null; error: string | null };

/** 空欄はエラーにせず「未入力」として扱う */
const parse = (schema: z.ZodType<number, string>, raw: string): Parsed => {
  if (raw.trim() === "") return { value: null, error: null };
  const result = schema.safeParse(raw.trim());
  return result.success
    ? { value: result.data, error: null }
    : { value: null, error: result.error.issues[0]?.message ?? "入力が不正です" };
};

const Page = () => {
  const [altitudeRaw, setAltitudeRaw] = useState("");
  const [pressureRaw, setPressureRaw] = useState("");

  const altitude = parse(altitudeSchema, altitudeRaw);
  const pressure = parse(pressureSchema, pressureRaw);

  const fromAltitude: (ChartPoint & { pressureHpa: number }) | null =
    altitude.value === null
      ? null
      : {
          altitudeM: altitude.value,
          pressureHpa: pressureAtAltitude(altitude.value),
          boilingC: boilingPointAtAltitude(altitude.value),
        };

  const fromPressure: ChartPoint | null =
    pressure.value === null
      ? null
      : {
          altitudeM: altitudeAtPressure(pressure.value),
          boilingC: waterBoilingPoint(pressure.value),
        };

  return (
    <main className="p-6 space-y-6 w-full">
      <div className="grid grid-cols-1 gap-6 max-w-3xl md:grid-cols-2">
        <section className="space-y-2">
          <h4 className="font-bold text-lg">
            <span className="inline-block w-3 h-3 rounded-full bg-rose-500 mr-2" />
            標高から求める
          </h4>
          <label className="flex flex-col gap-1">
            <span>標高 (m)</span>
            <input
              className={inputClass}
              inputMode="decimal"
              placeholder="例: 3776"
              value={altitudeRaw}
              onChange={(e) => setAltitudeRaw(e.target.value)}
            />
          </label>
          {altitude.error && (
            <p className="text-red-500 text-sm">{altitude.error}</p>
          )}
          {fromAltitude && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-lg">
              <dt>気圧</dt>
              <dd>約 {fromAltitude.pressureHpa.toFixed(0)} hPa</dd>
              <dt>沸点</dt>
              <dd className="font-bold">約 {fromAltitude.boilingC.toFixed(1)} ℃</dd>
            </dl>
          )}
        </section>

        <section className="space-y-2">
          <h4 className="font-bold text-lg">
            <span className="inline-block w-3 h-3 rotate-45 bg-amber-500 mr-2" />
            気圧から求める
          </h4>
          <label className="flex flex-col gap-1">
            <span>気圧 (hPa)</span>
            <input
              className={inputClass}
              inputMode="decimal"
              placeholder="例: 1013"
              value={pressureRaw}
              onChange={(e) => setPressureRaw(e.target.value)}
            />
          </label>
          {pressure.error && (
            <p className="text-red-500 text-sm">{pressure.error}</p>
          )}
          {fromPressure && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-lg">
              <dt>沸点</dt>
              <dd className="font-bold">約 {fromPressure.boilingC.toFixed(1)} ℃</dd>
              <dt>標高にすると</dt>
              <dd>約 {fromPressure.altitudeM.toFixed(0)} m 相当</dd>
            </dl>
          )}
          <p className="text-sm text-gray-600">
            天気予報の気圧（海面気圧）ではなく、その場所で実際に測った気圧を入れてください。
          </p>
        </section>
      </div>

      <BoilingPointChart fromAltitude={fromAltitude} fromPressure={fromPressure} />

      <section className="max-w-2xl">
        <h4 className="font-bold text-lg mb-2">有名な場所の沸点</h4>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="py-2 px-2 text-sm">場所</th>
              <th className="py-2 px-2 text-sm text-right">標高 (m)</th>
              <th className="py-2 px-2 text-sm text-right">気圧 (hPa)</th>
              <th className="py-2 px-2 text-sm text-right">沸点 (℃)</th>
            </tr>
          </thead>
          <tbody>
            {LANDMARKS.map((m) => (
              <tr key={m.name} className="border-b border-gray-200">
                <td className="py-2 px-2">{m.name}</td>
                <td className="py-2 px-2 text-right">{m.altitudeM}</td>
                <td className="py-2 px-2 text-right">
                  {pressureAtAltitude(m.altitudeM).toFixed(0)}
                </td>
                <td className="py-2 px-2 text-right">
                  {boilingPointAtAltitude(m.altitudeM).toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="max-w-2xl text-sm text-gray-600 space-y-1">
        <h4 className="font-bold text-base text-gray-800">計算のしかた</h4>
        <p>
          標高から気圧は国際標準大気（海面 1013.25 hPa・15 ℃）で、気圧から沸点は水の Antoine 式で求めています。
        </p>
        <p>
          目安として、標高が約 300 m 上がるごとに沸点は約 1 ℃ 下がります。実際の気圧は天気によって ±数十 hPa 変わるため、同じ場所でも沸点は 1 ℃ ほど上下します。
        </p>
      </section>
    </main>
  );
};

export default Page;
