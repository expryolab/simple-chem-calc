"use client";

import React, { useMemo, useState, type ClipboardEvent } from "react";
import {
  ContributionChart,
  MainEffectsChart,
  type FactorEffect,
} from "@/app/exp-design/components/OrthogonalArrayCharts";
import { formatContribution } from "@/app/exp-design/components/format";
import {
  isNumericCell,
  normalizeNumberCell,
  parseClipboardTable,
} from "@/utils/clipboardTable";
import {
  computeL18Anova,
  L18,
  L18_RUN_COUNT,
  L18_THREE_LEVEL_COLUMNS,
  type L18FactorInput,
} from "../anova";

type TwoLevelFactor = {
  enabled: boolean;
  name: string;
  levels: [string, string];
};

type ThreeLevelFactor = {
  id: string;
  name: string;
  levels: [string, string, string];
};

/** 表・グラフ用に、列と水準ラベルをまとめた割り当て済みの因子 */
type AssignedFactor = {
  key: string;
  name: string;
  column: number;
  levels: string[];
};

const newId = () => Math.random().toString(36).slice(2, 9);

const inputClass = "border rounded-lg px-2 py-2 text-sm";

export default function L18Simple() {
  const [twoLevel, setTwoLevel] = useState<TwoLevelFactor>({
    enabled: true,
    name: "因子A",
    levels: ["水準1", "水準2"],
  });
  const [threeLevel, setThreeLevel] = useState<ThreeLevelFactor[]>([
    { id: newId(), name: "因子B", levels: ["水準1", "水準2", "水準3"] },
  ]);
  const [results, setResults] = useState<(number | null)[]>(
    Array(L18_RUN_COUNT).fill(null),
  );

  // C1 = 2水準因子（使う場合）、C2〜 = 3水準因子を並び順に割り当てる
  const assigned: AssignedFactor[] = useMemo(
    () => [
      ...(twoLevel.enabled
        ? [{ key: "c1", name: twoLevel.name, column: 0, levels: [...twoLevel.levels] }]
        : []),
      ...threeLevel.map((f, i) => ({
        key: f.id,
        name: f.name,
        column: i + 1,
        levels: [...f.levels],
      })),
    ],
    [twoLevel, threeLevel],
  );

  const table = useMemo(() => {
    const header = ["Run", ...assigned.map((f) => `${f.name}（C${f.column + 1}）`)];
    const rows = L18.map((row, i) => [
      String(i + 1),
      ...assigned.map((f) => f.levels[row[f.column] - 1]),
    ]);
    return { header, rows };
  }, [assigned]);

  const anova = useMemo(
    () =>
      computeL18Anova(
        results,
        assigned.map((f): L18FactorInput => ({ name: f.name, column: f.column })),
      ),
    [results, assigned],
  );

  // グラフ用：水準ラベルを平均値に添える
  const chartEffects: FactorEffect[] = (anova?.factorEffects ?? []).map((f, idx) => ({
    name: f.name,
    contribution: f.contribution,
    levels: f.means.map((m, j) => ({ label: assigned[idx].levels[j], mean: m })),
  }));

  const addThreeLevel = () => {
    if (threeLevel.length >= L18_THREE_LEVEL_COLUMNS) return;
    setThreeLevel((prev) => [
      ...prev,
      {
        id: newId(),
        // C1 の因子A に続けて B, C, ... と名付ける
        name: `因子${String.fromCharCode(66 + prev.length)}`,
        levels: ["水準1", "水準2", "水準3"],
      },
    ]);
  };
  const removeThreeLevel = (id: string) =>
    setThreeLevel((prev) => prev.filter((f) => f.id !== id));
  const updateThreeLevel = (id: string, patch: Partial<ThreeLevelFactor>) =>
    setThreeLevel((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const setResult = (idx: number, value: string) =>
    setResults((prev) => {
      const next = [...prev];
      next[idx] = value === "" ? null : parseFloat(value);
      return next;
    });

  // Excel 等からコピーした結果の列を、フォーカスした Run から下へ流し込む（19 個目以降は捨てる）
  const handleResultPaste =
    (startIndex: number) => (e: ClipboardEvent<HTMLInputElement>) => {
      const table = parseClipboardTable(e.clipboardData.getData("text/plain"));
      if (!table) return; // 単一セルは通常の貼り付け
      e.preventDefault();
      // 複数列をコピーした場合は最後の列を結果とみなす（「Run・結果」の2列など）
      const values = table
        .map((row) => row[row.length - 1] ?? "")
        .filter((cell) => isNumericCell(cell))
        .map((cell) => parseFloat(normalizeNumberCell(cell)));
      setResults((prev) => {
        const next = [...prev];
        values.forEach((v, i) => {
          if (startIndex + i < next.length) next[startIndex + i] = v;
        });
        return next;
      });
    };

  return (
    <div className="mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">L18 直交表と分散分析</h1>
      <p className="text-sm text-gray-600">
        L18(2¹×3⁷)・主効果のみ。2水準の因子を1つ（C1）と、3水準の因子を最大7つ（C2〜C8）割り当てられます。
        実験結果を入力すると分散分析（ANOVA）を実施します。
      </p>

      {/* 因子入力 */}
      <section className="bg-white rounded-2xl shadow p-4 space-y-5">
        <h2 className="font-semibold">因子の定義</h2>

        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">2水準の因子（C1）</h3>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-indigo-600"
                checked={twoLevel.enabled}
                onChange={(e) => setTwoLevel((p) => ({ ...p, enabled: e.target.checked }))}
              />
              使う
            </label>
          </div>
          {twoLevel.enabled ? (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center border rounded-xl p-3">
              <div className="md:col-span-1 text-xs text-gray-500">C1</div>
              <input
                className={`md:col-span-3 ${inputClass}`}
                aria-label="2水準因子の名前"
                value={twoLevel.name}
                onChange={(e) => setTwoLevel((p) => ({ ...p, name: e.target.value }))}
                placeholder="因子名 (例: 撹拌)"
              />
              {([0, 1] as const).map((j) => (
                <input
                  key={j}
                  className={`md:col-span-2 ${inputClass}`}
                  aria-label={`2水準因子の水準${j + 1}`}
                  value={twoLevel.levels[j]}
                  onChange={(e) =>
                    setTwoLevel((p) => {
                      const levels: [string, string] = [...p.levels];
                      levels[j] = e.target.value;
                      return { ...p, levels };
                    })
                  }
                  placeholder={`水準${j + 1}`}
                />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-gray-500">
              C1 は使いません（C1 の効果は誤差として扱います）。
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">3水準の因子（C2〜C8）</h3>
            <button
              onClick={addThreeLevel}
              disabled={threeLevel.length >= L18_THREE_LEVEL_COLUMNS}
              className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-sm disabled:opacity-40"
            >
              因子を追加
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {threeLevel.map((f, i) => (
              <div
                key={f.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center border rounded-xl p-3"
              >
                <div className="md:col-span-1 text-xs text-gray-500">C{i + 2}</div>
                <input
                  className={`md:col-span-3 ${inputClass}`}
                  aria-label={`C${i + 2}の因子名`}
                  value={f.name}
                  onChange={(e) => updateThreeLevel(f.id, { name: e.target.value })}
                  placeholder="因子名 (例: 温度)"
                />
                {([0, 1, 2] as const).map((j) => (
                  <input
                    key={j}
                    className={`md:col-span-2 ${inputClass}`}
                    aria-label={`C${i + 2}の水準${j + 1}`}
                    value={f.levels[j]}
                    onChange={(e) => {
                      const levels: [string, string, string] = [...f.levels];
                      levels[j] = e.target.value;
                      updateThreeLevel(f.id, { levels });
                    }}
                    placeholder={`水準${j + 1}`}
                  />
                ))}
                <div className="md:col-span-2 flex justify-end">
                  <button
                    onClick={() => removeThreeLevel(f.id)}
                    className="text-xs text-red-600"
                    aria-label={`C${i + 2}の因子を削除`}
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
          </div>
          {threeLevel.length >= L18_THREE_LEVEL_COLUMNS && (
            <p className="mt-2 text-xs text-gray-500">
              これ以上は追加できません（L18の3水準の列は7つまで）。
            </p>
          )}
        </div>
      </section>

      {/* テーブル */}
      <section className="bg-white rounded-2xl shadow p-4 overflow-x-auto">
        <h2 className="font-semibold">実験計画（L18）</h2>
        {assigned.length === 0 ? (
          <p className="text-sm text-gray-500 mt-3">因子を1つ以上定義してください。</p>
        ) : (
          <table className="min-w-full text-sm mt-3">
            <thead>
              <tr className="border-b">
                {table.header.map((h, i) => (
                  <th key={i} className="text-left py-2 pr-4 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, idx) => (
                <tr key={idx} className="border-b last:border-0">
                  {row.map((cell, i) => (
                    <td key={i} className="py-2 pr-4 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-xs text-gray-500 mt-3">
          メモ：3水準の因子は並び順に C2, C3, ... へ割り当てます。並び順を変えると割当も変わります。
        </p>
      </section>

      {/* 結果入力 */}
      <section className="bg-white rounded-2xl shadow p-4">
        <h2 className="font-semibold">実験結果の入力</h2>
        <p className="text-xs text-gray-500 mt-1">
          各実験ランの結果（応答値）を入力してください。Excel・Googleスプレッドシートで結果の列（縦18セル）をコピーし、Run 1 の欄に貼り付けるとまとめて入力できます。
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {results.map((result, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <label htmlFor={`l18-run-${idx + 1}`} className="text-sm font-medium w-16 shrink-0">
                Run {idx + 1}:
              </label>
              <input
                id={`l18-run-${idx + 1}`}
                type="number"
                step="any"
                className="min-w-0 flex-1 border rounded-lg px-3 py-2 text-sm"
                value={result ?? ""}
                onChange={(e) => setResult(idx, e.target.value)}
                onPaste={handleResultPaste(idx)}
                placeholder="結果値"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 分散分析表 */}
      {anova && (
        <section className="bg-white rounded-2xl shadow p-4">
          <h2 className="font-semibold">分散分析表（ANOVA）</h2>
          <p className="text-xs text-gray-500 mt-1">全体平均: {anova.grandMean.toFixed(3)}</p>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-2 px-3 font-semibold">要因</th>
                  <th className="text-right py-2 px-3 font-semibold">平方和(SS)</th>
                  <th className="text-right py-2 px-3 font-semibold">自由度(df)</th>
                  <th className="text-right py-2 px-3 font-semibold">平均平方(MS)</th>
                  <th className="text-right py-2 px-3 font-semibold">寄与率(%)</th>
                </tr>
              </thead>
              <tbody>
                {anova.factorEffects.map((factor, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="py-2 px-3">{factor.name}</td>
                    <td className="text-right py-2 px-3">{factor.ss.toFixed(3)}</td>
                    <td className="text-right py-2 px-3">{factor.df}</td>
                    <td className="text-right py-2 px-3">{factor.ms.toFixed(3)}</td>
                    <td className="text-right py-2 px-3">
                      {formatContribution(factor.contribution)}
                    </td>
                  </tr>
                ))}
                <tr className="border-b">
                  <td className="py-2 px-3">誤差</td>
                  <td className="text-right py-2 px-3">{anova.errorSS.toFixed(3)}</td>
                  <td className="text-right py-2 px-3">{anova.errorDf}</td>
                  <td className="text-right py-2 px-3">{anova.errorMs.toFixed(3)}</td>
                  <td className="text-right py-2 px-3">
                    {formatContribution(anova.errorContribution)}
                  </td>
                </tr>
                <tr className="font-semibold bg-gray-50">
                  <td className="py-2 px-3">合計</td>
                  <td className="text-right py-2 px-3">{anova.totalSS.toFixed(3)}</td>
                  <td className="text-right py-2 px-3">{anova.totalDf}</td>
                  <td className="text-right py-2 px-3">-</td>
                  <td className="text-right py-2 px-3">100.00%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 水準別平均 */}
          <div className="mt-6">
            <h3 className="font-semibold text-sm mb-3">各因子の水準別平均</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {anova.factorEffects.map((factor, idx) => (
                <div key={idx} className="border rounded-lg p-3">
                  <div className="font-medium text-sm mb-2">{factor.name}</div>
                  <div className="text-xs space-y-1">
                    {factor.means.map((m, j) => (
                      <div key={j} className="flex justify-between">
                        <span className="text-gray-600">
                          水準{j + 1} ({assigned[idx].levels[j]}):
                        </span>
                        <span className="font-medium">{m.toFixed(3)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* グラフ */}
      {anova && (
        <section className="bg-white rounded-2xl shadow p-4 space-y-6">
          <h2 className="font-semibold">グラフ</h2>
          <div>
            <h3 className="font-semibold text-sm">要因効果図</h3>
            <p className="text-xs text-gray-500 mt-1">
              各因子の水準ごとの平均を結んだ線です。上下の幅が大きいほど結果への影響が大きい因子です。3水準の因子は、途中の水準で最大・最小になる（山型・谷型の）効果も読み取れます。破線は全体平均。
            </p>
            <div className="mt-3 overflow-x-auto">
              <MainEffectsChart effects={chartEffects} grandMean={anova.grandMean} />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-sm">寄与率</h3>
            {anova.totalSS > 0 ? (
              <div className="mt-3">
                <ContributionChart
                  effects={chartEffects}
                  errorContribution={Math.max(0, anova.errorContribution)}
                />
              </div>
            ) : (
              <p className="text-xs text-gray-500 mt-1">
                結果がすべて同じ値のため、寄与率は計算できません。
              </p>
            )}
          </div>
        </section>
      )}

      <details className="text-sm text-gray-600">
        <summary className="cursor-pointer font-medium">機能説明</summary>
        <ul className="list-disc ml-5 mt-2 space-y-1">
          <li>L18は定数配列。C1 は1/2の2水準、C2〜C8 は1/2/3の3水準。</li>
          <li>2水準の因子は C1 に、3水準の因子は並び順に C2〜C8 に割り当てます。</li>
          <li>実験結果を18ランすべて入力すると分散分析表が自動表示されます。</li>
          <li>各因子の自由度は、2水準なら1、3水準なら2。全体の自由度は17です。</li>
          <li>8列すべてを使っても誤差の自由度が2残るので、常に誤差を評価できます。</li>
        </ul>
      </details>
    </div>
  );
}
