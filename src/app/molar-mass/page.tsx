"use client";
import { useState } from "react";

import { calcMolarMass, parseFormula } from "@/utils/molarMass";

/** 0.5 水和物などで出る小数の計算誤差を表示しない */
const formatCount = (count: number): string => String(Number(count.toFixed(4)));

const Page = () => {
  const [formula, setFormula] = useState("");

  // 空欄はエラーにせず「未入力」として扱う
  const parsed = formula.trim() === "" ? null : parseFormula(formula);
  const result = parsed?.ok ? calcMolarMass(parsed.counts) : null;

  return (
    <main className="p-6 space-y-6 w-full">
      <div className="space-y-1 max-w-2xl">
        <label className="flex flex-col gap-1">
          <span>化学式</span>
          <input
            className="w-full h-9 border border-gray-900 border-solid rounded-lg text-lg px-2 md:w-96"
            placeholder="例: Ca(OH)2"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
          />
        </label>
        {parsed && !parsed.ok && (
          <p className="text-red-500 text-sm" role="alert">
            {parsed.error}
          </p>
        )}
      </div>

      {result && (
        <>
          <p className="text-lg" aria-live="polite">
            モル質量:{" "}
            <span className="font-bold">{result.total.toFixed(2)} g/mol</span>
          </p>

          {result.massNumberElements.length > 0 && (
            <p className="text-sm text-amber-700 max-w-2xl">
              ※ {result.massNumberElements.map((e) => e.symbol).join("、")}{" "}
              は標準原子量がないため、質量数で計算しています。
            </p>
          )}

          <section className="max-w-2xl">
            <h4 className="font-bold text-lg mb-2">元素ごとの内訳</h4>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="py-2 px-1 text-sm md:px-2">元素</th>
                  <th className="py-2 px-1 text-sm text-right md:px-2">
                    原子量
                  </th>
                  <th className="py-2 px-1 text-sm text-right md:px-2">個数</th>
                  <th className="py-2 px-1 text-sm text-right md:px-2">小計</th>
                  <th className="py-2 px-1 text-sm text-right md:px-2">
                    質量%
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map(({ element, count, mass, percent }) => (
                  <tr key={element.symbol} className="border-b border-gray-200">
                    <td className="py-2 px-1 md:px-2">
                      <span className="font-bold">{element.symbol}</span>{" "}
                      <span className="text-sm text-gray-600">
                        {element.nameJa}
                      </span>
                    </td>
                    <td className="py-2 px-1 text-right md:px-2">
                      {element.atomicWeight}
                    </td>
                    <td className="py-2 px-1 text-right md:px-2">
                      {formatCount(count)}
                    </td>
                    <td className="py-2 px-1 text-right md:px-2">
                      {mass.toFixed(2)}
                    </td>
                    <td className="py-2 px-1 text-right md:px-2">
                      {percent.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}

      <section className="max-w-2xl text-sm text-gray-600 space-y-1">
        <h4 className="font-bold text-base text-gray-800">入力のしかた</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            元素記号の大文字と小文字は区別します（CO は一酸化炭素、Co
            はコバルト）。
          </li>
          <li>括弧が使えます（例: Ca(OH)2、K4[Fe(CN)6]）。</li>
          <li>
            水和物は「・」か「*」で区切ります（例: CuSO4・5H2O、CuSO4*5H2O）。
          </li>
          <li>イオンの電荷は付けずに入力してください（例: SO4）。</li>
        </ul>
        <p>
          原子量は IUPAC
          の標準原子量を有効数字5桁程度に丸めた値です。モル質量は小数第2位まで表示します。
        </p>
      </section>
    </main>
  );
};

export default Page;
