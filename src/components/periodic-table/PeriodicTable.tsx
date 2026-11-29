"use client";

import { useState } from "react";
import {
  atomicWeightValue,
  CATEGORY_LABELS,
  ELEMENTS,
  isMassNumber,
  type Category,
  type Element,
} from "./elements";

const CATEGORY_COLORS: Record<Category, string> = {
  "alkali-metal": "bg-red-100 border-red-300",
  "alkaline-earth-metal": "bg-orange-100 border-orange-300",
  "transition-metal": "bg-yellow-100 border-yellow-300",
  "post-transition-metal": "bg-lime-100 border-lime-300",
  metalloid: "bg-teal-100 border-teal-300",
  nonmetal: "bg-sky-100 border-sky-300",
  halogen: "bg-indigo-100 border-indigo-300",
  "noble-gas": "bg-purple-100 border-purple-300",
  lanthanoid: "bg-pink-100 border-pink-300",
  actinoid: "bg-rose-100 border-rose-300",
};

const GROUPS = Array.from({ length: 18 }, (_, i) => i + 1);
const PERIODS = Array.from({ length: 7 }, (_, i) => i + 1);

/** 1列目は周期番号、1行目は族番号なので、元素の位置を1つずつずらす */
const gridPosition = (row: number, column: number) => ({
  gridRow: row + 1,
  gridColumn: column + 1,
});

type CopyStatus = "idle" | "copied" | "failed";

const ElementDetail = ({ element }: { element: Element | null }) => {
  const [copy, setCopy] = useState<{ number: number; status: CopyStatus }>({
    number: 0,
    status: "idle",
  });

  if (!element) {
    return (
      <p className="text-gray-500 text-sm h-full flex items-center">
        元素をクリックすると原子量などを表示します。
      </p>
    );
  }

  const status = copy.number === element.number ? copy.status : "idle";
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(atomicWeightValue(element));
      setCopy({ number: element.number, status: "copied" });
    } catch {
      setCopy({ number: element.number, status: "failed" });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <div
        className={`flex flex-col items-center justify-center size-20 rounded-lg border-2 ${CATEGORY_COLORS[element.category]}`}
      >
        <span className="text-xs text-gray-600">{element.number}</span>
        <span className="text-3xl font-bold leading-none">
          {element.symbol}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
        <dt className="font-bold">元素名</dt>
        <dd>{element.nameJa}</dd>
        <dt className="font-bold">原子番号</dt>
        <dd>{element.number}</dd>
        <dt className="font-bold">
          {isMassNumber(element) ? "質量数" : "原子量"}
        </dt>
        <dd>
          {element.atomicWeight}
          {isMassNumber(element) && (
            <span className="ml-2 text-xs text-gray-500">
              （安定同位体なし・最も長寿命な同位体）
            </span>
          )}
        </dd>
        <dt className="font-bold">分類</dt>
        <dd>
          {CATEGORY_LABELS[element.category]}（{element.period}周期
          {element.group}族）
        </dd>
      </dl>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-lg border border-indigo-600 px-3 py-1 text-indigo-600 hover:bg-indigo-50"
          onClick={handleCopy}
        >
          {isMassNumber(element) ? "質量数" : "原子量"}をコピー
        </button>
        <span role="status" className="text-sm text-gray-600">
          {status === "copied" && "コピーしました"}
          {status === "failed" && "コピーできませんでした"}
        </span>
      </div>
    </div>
  );
};

export const PeriodicTable = () => {
  const [selected, setSelected] = useState<Element | null>(null);

  return (
    <section className="w-full space-y-4" aria-labelledby="periodic-table-title">
      <h2 id="periodic-table-title" className="text-lg font-medium">
        周期表
      </h2>

      <div className="min-h-24 rounded-lg border border-gray-200 bg-gray-50 p-3">
        <ElementDetail element={selected} />
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          className="grid min-w-[52rem] gap-0.5 grid-cols-[1.5rem_repeat(18,minmax(0,1fr))] grid-rows-[auto_repeat(7,auto)_0.75rem_auto_auto]"
          role="group"
          aria-label="元素の一覧"
        >
          {GROUPS.map((g) => (
            <span
              key={`g${g}`}
              className="text-center text-xs text-gray-400"
              style={{ gridRow: 1, gridColumn: g + 1 }}
            >
              {g}
            </span>
          ))}
          {PERIODS.map((p) => (
            <span
              key={`p${p}`}
              className="flex items-center justify-center text-xs text-gray-400"
              style={{ gridRow: p + 1, gridColumn: 1 }}
            >
              {p}
            </span>
          ))}

          {/* 第6・7周期の3族はランタノイド・アクチノイドの行を指す */}
          {[
            { row: 6, numbers: "57–71", symbols: "La–Lu", category: "lanthanoid" as const },
            { row: 7, numbers: "89–103", symbols: "Ac–Lr", category: "actinoid" as const },
          ].map(({ row, numbers, symbols, category }) => (
            <span
              key={category}
              title={CATEGORY_LABELS[category]}
              className={`flex flex-col items-center justify-center rounded border text-[0.6rem] text-gray-600 ${CATEGORY_COLORS[category]}`}
              style={gridPosition(row, 3)}
            >
              <span>{numbers}</span>
              <span className="text-xs font-bold">{symbols}</span>
            </span>
          ))}

          {ELEMENTS.map((element) => {
            const isSelected = selected?.number === element.number;
            return (
              <button
                key={element.number}
                type="button"
                aria-label={`${element.number} ${element.symbol} ${element.nameJa}`}
                aria-pressed={isSelected}
                onClick={() => setSelected(element)}
                className={`flex aspect-square flex-col items-center justify-center rounded border leading-tight transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-indigo-600 ${CATEGORY_COLORS[element.category]} ${isSelected ? "ring-2 ring-indigo-600" : ""}`}
                style={gridPosition(element.row, element.column)}
              >
                <span className="text-[0.6rem] text-gray-600">
                  {element.number}
                </span>
                <span className="text-base font-bold">{element.symbol}</span>
                <span className="text-[0.55rem] text-gray-600">
                  {element.atomicWeight}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
        {(Object.keys(CATEGORY_LABELS) as Category[]).map((category) => (
          <li key={category} className="flex items-center gap-1.5">
            <span
              className={`inline-block size-3 rounded-sm border ${CATEGORY_COLORS[category]}`}
            />
            {CATEGORY_LABELS[category]}
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500">
        原子量は IUPAC の標準原子量を丸めた値です。[ ]
        は安定同位体のない元素で、最も長寿命な同位体の質量数を示します。
      </p>
    </section>
  );
};
