"use client";
import { useState } from "react";
import { z } from "zod";

import {
  BMI_CATEGORIES,
  type BmiCategory,
  calcBmi,
  findBmiCategory,
  formatBmi,
  formatBoundaryWeight,
  HEIGHT_RANGE,
  STANDARD_BMI,
  WEIGHT_RANGE,
  weightAtBmi,
} from "@/utils/bmi";

const inputClass =
  "w-full h-9 border border-gray-900 border-solid rounded-lg text-lg px-2 md:w-48";

const rangedNumber = (min: number, max: number) =>
  z
    .string()
    .regex(/^[0-9]+(\.[0-9]+)?$/, "半角数字のみです")
    .transform(Number)
    .refine((n) => n >= min && n <= max, {
      message: `${min} 〜 ${max} の範囲で入力してください`,
    });

const heightSchema = rangedNumber(HEIGHT_RANGE.min, HEIGHT_RANGE.max);
const weightSchema = rangedNumber(WEIGHT_RANGE.min, WEIGHT_RANGE.max);

type Parsed = { value: number | null; error: string | null };

/** 空欄はエラーにせず「未入力」として扱う */
const parse = (schema: z.ZodType<number, string>, raw: string): Parsed => {
  if (raw.trim() === "") return { value: null, error: null };
  const result = schema.safeParse(raw.trim());
  return result.success
    ? { value: result.data, error: null }
    : { value: null, error: result.error.issues[0]?.message ?? "入力が不正です" };
};

const rangeText = (
  { min, max }: BmiCategory,
  format: (bmi: number) => string,
): string => {
  if (min === 0) return `${format(max)} 未満`;
  if (max === Infinity) return `${format(min)} 以上`;
  return `${format(min)} 〜 ${format(max)} 未満`;
};

const Page = () => {
  const [heightRaw, setHeightRaw] = useState("");
  const [weightRaw, setWeightRaw] = useState("");

  const height = parse(heightSchema, heightRaw);
  const weight = parse(weightSchema, weightRaw);

  const heightCm = height.value;
  const bmi =
    heightCm === null || weight.value === null
      ? null
      : calcBmi(heightCm, weight.value);
  const category = bmi === null ? null : findBmiCategory(bmi);

  return (
    <main className="p-6 space-y-6 w-full">
      <div className="grid grid-cols-1 gap-6 max-w-2xl md:grid-cols-2">
        <div className="space-y-1">
          <label className="flex flex-col gap-1">
            <span>身長 (cm)</span>
            <input
              className={inputClass}
              inputMode="decimal"
              placeholder="例: 170"
              value={heightRaw}
              onChange={(e) => setHeightRaw(e.target.value)}
            />
          </label>
          {height.error && (
            <p className="text-red-500 text-sm">{height.error}</p>
          )}
        </div>
        <div className="space-y-1">
          <label className="flex flex-col gap-1">
            <span>体重 (kg)</span>
            <input
              className={inputClass}
              inputMode="decimal"
              placeholder="例: 65"
              value={weightRaw}
              onChange={(e) => setWeightRaw(e.target.value)}
            />
          </label>
          {weight.error && (
            <p className="text-red-500 text-sm">{weight.error}</p>
          )}
        </div>
      </div>

      {heightCm !== null && (
        <dl
          className="grid grid-cols-[auto_1fr] gap-x-3 text-lg"
          aria-live="polite"
        >
          {bmi !== null && category !== null && (
            <>
              <dt>BMI</dt>
              <dd className="font-bold">{formatBmi(bmi)}</dd>
              <dt>判定</dt>
              <dd className="font-bold">{category.name}</dd>
            </>
          )}
          <dt>標準体重</dt>
          <dd>{weightAtBmi(heightCm, STANDARD_BMI).toFixed(1)} kg</dd>
        </dl>
      )}

      <section className="max-w-2xl">
        <h4 className="font-bold text-lg mb-2">判定の基準</h4>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="py-2 px-2 text-sm">判定</th>
              <th className="py-2 px-2 text-sm text-right">BMI</th>
              {heightCm !== null && (
                <th className="py-2 px-2 text-sm text-right">
                  {heightCm} cm での体重 (kg)
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {BMI_CATEGORIES.map((c) => {
              const isCurrent = c === category;
              return (
                <tr
                  key={c.name}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`border-b border-gray-200 ${
                    isCurrent ? "bg-indigo-100 font-bold" : ""
                  }`}
                >
                  <td className="py-2 px-2">{c.name}</td>
                  <td className="py-2 px-2 text-right">
                    {rangeText(c, (v) => v.toFixed(1))}
                  </td>
                  {heightCm !== null && (
                    <td className="py-2 px-2 text-right">
                      {rangeText(c, (v) => formatBoundaryWeight(heightCm, v))}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="max-w-2xl text-sm text-gray-600 space-y-1">
        <h4 className="font-bold text-base text-gray-800">計算のしかた</h4>
        <p>
          BMI = 体重 (kg) ÷ 身長 (m) ÷ 身長 (m)。標準体重は BMI が {STANDARD_BMI}{" "}
          になる体重です。
        </p>
        <p>
          判定は日本肥満学会の成人向けの基準です。子どもや妊娠中の方には当てはまりません。また、BMI
          は筋肉と脂肪を区別しないため、目安としてお使いください。
        </p>
      </section>
    </main>
  );
};

export default Page;
