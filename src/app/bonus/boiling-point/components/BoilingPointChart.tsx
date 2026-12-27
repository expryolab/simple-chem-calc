"use client";

import {
  ALTITUDE_RANGE,
  boilingPointAtAltitude,
  LANDMARKS,
} from "@/utils/boilingPoint";

export type ChartPoint = {
  altitudeM: number;
  boilingC: number;
};

type Props = {
  /** 標高から計算した点 */
  fromAltitude: ChartPoint | null;
  /** 気圧から計算した点（相当する標高に置く） */
  fromPressure: ChartPoint | null;
};

const WIDTH = 560;
const HEIGHT = 380;
const PAD = { top: 16, right: 20, bottom: 52, left: 60 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

const X_MIN = ALTITUDE_RANGE.min;
const X_MAX = ALTITUDE_RANGE.max;
const Y_MIN = 65;
const Y_MAX = 105;

const X_TICKS = Array.from({ length: 12 }, (_, i) => X_MIN + i * 1000);
const Y_TICKS = Array.from({ length: 9 }, (_, i) => Y_MIN + i * 5);

/** 曲線は 100 m 刻みで折れ線にする（十分なめらかに見える） */
const CURVE_STEP_M = 100;

const sx = (x: number): number =>
  PAD.left + ((x - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
const sy = (y: number): number =>
  PAD.top + PLOT_H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * PLOT_H;

const BOTTOM = PAD.top + PLOT_H;

const curvePoints = (() => {
  const points: string[] = [];
  for (let h = X_MIN; h <= X_MAX; h += CURVE_STEP_M) {
    points.push(`${sx(h)},${sy(boilingPointAtAltitude(h))}`);
  }
  return points.join(" ");
})();

/** 入力値の点から両軸へ下ろす破線 */
const GuideLines = ({
  point,
  className,
}: {
  point: ChartPoint;
  className: string;
}) => (
  <polyline
    points={`${PAD.left},${sy(point.boilingC)} ${sx(point.altitudeM)},${sy(point.boilingC)} ${sx(point.altitudeM)},${BOTTOM}`}
    fill="none"
    className={className}
    strokeDasharray="4 3"
  />
);

export const BoilingPointChart = ({ fromAltitude, fromPressure }: Props) => {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full h-auto max-w-2xl bg-white rounded-lg border border-gray-200"
      role="img"
      aria-label="標高と水の沸点の関係を表すグラフ。標高が高いほど沸点が下がる"
    >
      <defs>
        <clipPath id="boiling-plot-area">
          <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
        </clipPath>
      </defs>

      {/* グリッドと目盛り（横軸のラベルは 2000 m ごと） */}
      {X_TICKS.map((t) => (
        <g key={`x-${t}`}>
          <line
            x1={sx(t)}
            y1={PAD.top}
            x2={sx(t)}
            y2={BOTTOM}
            className={t === 0 ? "stroke-gray-300" : "stroke-gray-100"}
          />
          {t % 2000 === 0 && (
            <text
              x={sx(t)}
              y={BOTTOM + 18}
              textAnchor="middle"
              className="fill-gray-600 text-[12px]"
            >
              {t}
            </text>
          )}
        </g>
      ))}
      {Y_TICKS.map((t) => (
        <g key={`y-${t}`}>
          <line
            x1={PAD.left}
            y1={sy(t)}
            x2={PAD.left + PLOT_W}
            y2={sy(t)}
            className={t === 100 ? "stroke-gray-300" : "stroke-gray-100"}
          />
          <text
            x={PAD.left - 8}
            y={sy(t)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-gray-600 text-[12px]"
          >
            {t}
          </text>
        </g>
      ))}

      {/* 軸 */}
      <line
        x1={PAD.left}
        y1={BOTTOM}
        x2={PAD.left + PLOT_W}
        y2={BOTTOM}
        className="stroke-gray-500"
      />
      <line
        x1={PAD.left}
        y1={PAD.top}
        x2={PAD.left}
        y2={BOTTOM}
        className="stroke-gray-500"
      />

      {/* 軸タイトル */}
      <text
        x={PAD.left + PLOT_W / 2}
        y={HEIGHT - 10}
        textAnchor="middle"
        className="fill-gray-800 text-[13px]"
      >
        標高 (m)
      </text>
      <text
        transform={`translate(16 ${PAD.top + PLOT_H / 2}) rotate(-90)`}
        textAnchor="middle"
        className="fill-gray-800 text-[13px]"
      >
        水の沸点 (℃)
      </text>

      <g clipPath="url(#boiling-plot-area)">
        <polyline
          points={curvePoints}
          fill="none"
          className="stroke-indigo-500"
          strokeWidth={2}
        />

        {/* 有名地点：隣どうしで重ならないよう、ラベルを右上と左下に交互に置く */}
        {LANDMARKS.map((m, i) => {
          const bp = boilingPointAtAltitude(m.altitudeM);
          const above = i % 2 === 0;
          return (
            <g key={m.name}>
              <circle
                cx={sx(m.altitudeM)}
                cy={sy(bp)}
                r={3.5}
                className="fill-gray-700"
              >
                <title>{`${m.name}（${m.altitudeM} m）: 約 ${bp.toFixed(1)} ℃`}</title>
              </circle>
              <text
                x={sx(m.altitudeM) + (above ? 5 : -5)}
                y={sy(bp) + (above ? -8 : 16)}
                textAnchor={above ? "start" : "end"}
                className="fill-gray-700 text-[11px]"
              >
                {m.name}
              </text>
            </g>
          );
        })}

        {fromPressure && (
          <g>
            <GuideLines point={fromPressure} className="stroke-amber-500" />
            <rect
              x={sx(fromPressure.altitudeM) - 5}
              y={sy(fromPressure.boilingC) - 5}
              width={10}
              height={10}
              transform={`rotate(45 ${sx(fromPressure.altitudeM)} ${sy(fromPressure.boilingC)})`}
              className="fill-amber-500 stroke-white"
            />
          </g>
        )}

        {fromAltitude && (
          <g>
            <GuideLines point={fromAltitude} className="stroke-rose-500" />
            <circle
              cx={sx(fromAltitude.altitudeM)}
              cy={sy(fromAltitude.boilingC)}
              r={6}
              className="fill-rose-500 stroke-white"
              strokeWidth={1.5}
            />
          </g>
        )}
      </g>
    </svg>
  );
};
