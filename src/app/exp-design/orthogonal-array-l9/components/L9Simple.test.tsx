import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import L9Simple from "./L9Simple";

/** anova.test.ts と同じダミーデータ（合成反応の収率%、3水準） */
const FACTORS = [
  { name: "温度", levels: ["60℃", "70℃", "80℃"] },
  { name: "反応時間", levels: ["1h", "2h", "3h"] },
  { name: "触媒量", levels: ["0.5%", "1%", "2%"] },
];
const RESULTS = ["62.9", "65.8", "66.3", "71.2", "74.1", "76.7", "67.2", "72.7", "73.1"];

type User = ReturnType<typeof userEvent.setup>;

const replaceText = async (user: User, input: HTMLElement, text: string) => {
  await user.clear(input);
  await user.type(input, text);
};

/** 因子を定義する（初期表示の1因子 + 不足分を追加） */
const defineFactors = async (
  user: User,
  factors: { name: string; levels: string[] }[] = FACTORS,
) => {
  for (let i = 1; i < factors.length; i++) {
    await user.click(screen.getByRole("button", { name: "因子を追加" }));
  }
  const names = screen.getAllByPlaceholderText("因子名 (例: 温度)");
  const levelInputs = [1, 2, 3].map((l) =>
    screen.getAllByPlaceholderText(`水準${l}`),
  );
  for (const [i, f] of factors.entries()) {
    await replaceText(user, names[i], f.name);
    for (const [l, label] of f.levels.entries()) {
      await replaceText(user, levelInputs[l][i], label);
    }
  }
};

const enterResults = async (user: User, values: string[]) => {
  const inputs = screen.getAllByPlaceholderText("結果値");
  for (const [i, v] of values.entries()) {
    await user.type(inputs[i], v);
  }
};

const sectionOf = (heading: string): HTMLElement =>
  screen.getByRole("heading", { name: heading }).closest("section")!;

/** 1列目のテキストで行を探す */
const rowIn = (section: HTMLElement, firstCell: string): HTMLElement =>
  within(section)
    .getAllByRole("row")
    .find((r) => r.querySelector("td")?.textContent === firstCell)!;

describe("L9Simple", () => {
  test("実験計画の表は L9 の水準どおりになる", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user);

    const plan = sectionOf("実験計画（L9）");
    const cells = (run: string) =>
      Array.from(rowIn(plan, run).querySelectorAll("td")).map(
        (td) => td.textContent,
      );
    expect(cells("1")).toEqual(["1", "60℃", "1h", "0.5%"]);
    expect(cells("5")).toEqual(["5", "70℃", "2h", "2%"]);
    expect(cells("9")).toEqual(["9", "80℃", "3h", "1%"]);
  });

  test("因子は4つまでしか追加できない", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    const add = screen.getByRole("button", { name: "因子を追加" });
    for (let i = 0; i < 3; i++) await user.click(add);

    expect(screen.getAllByPlaceholderText("因子名 (例: 温度)")).toHaveLength(4);
    expect(add).toBeDisabled();
    expect(
      screen.getByText("これ以上は追加できません（L9の列は4つまで）。"),
    ).toBeInTheDocument();
  });

  test("結果が9ラン分そろうまで分散分析表とグラフは表示されない", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user);
    await enterResults(user, RESULTS.slice(0, 8));

    expect(
      screen.queryByRole("heading", { name: "分散分析表（ANOVA）" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  test("ダミーデータを入力すると分散分析表とグラフが表示される", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user);
    await enterResults(user, RESULTS);

    // 分散分析表
    const anova = sectionOf("分散分析表（ANOVA）");
    expect(within(anova).getByText("全体平均: 70.000")).toBeInTheDocument();
    expect(rowIn(anova, "温度")).toHaveTextContent("126.000");
    expect(rowIn(anova, "温度")).toHaveTextContent("63.000");
    expect(rowIn(anova, "温度")).toHaveTextContent("74.28%");
    expect(rowIn(anova, "反応時間")).toHaveTextContent("39.887");
    expect(rowIn(anova, "誤差")).toHaveTextContent("0.047");
    expect(rowIn(anova, "誤差")).toHaveTextContent("0.03%");
    expect(rowIn(anova, "合計")).toHaveTextContent("169.620");

    // 要因効果図：因子ごとに3水準の点が描かれる
    const mainEffects = screen.getByRole("img", { name: "要因効果図" });
    for (const label of ["温度", "触媒量", "60℃", "70℃", "80℃", "2h"]) {
      expect(within(mainEffects).getByText(label)).toBeInTheDocument();
    }
    expect(
      within(mainEffects).getByText("温度 水準2 (70℃): 74.000"),
    ).toBeInTheDocument();
    // 3因子 × 3水準 = 9点
    expect(mainEffects.querySelectorAll("circle")).toHaveLength(9);

    // 寄与率グラフ：大きい順（誤差を含む）に並ぶ
    const contribution = screen.getByRole("img", { name: "寄与率グラフ" });
    const order = within(contribution)
      .getAllByText(/^(温度|反応時間|触媒量|誤差)$/)
      .map((el) => el.textContent);
    expect(order).toEqual(["温度", "反応時間", "触媒量", "誤差"]);
    expect(within(contribution).getByText("74.3%")).toBeInTheDocument();
  });

  test("4因子（全列使用）だと誤差の行と寄与率グラフの誤差は出ない", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user, [
      ...FACTORS,
      { name: "攪拌", levels: ["弱", "中", "強"] },
    ]);
    await enterResults(user, RESULTS);

    const anova = sectionOf("分散分析表（ANOVA）");
    expect(rowIn(anova, "誤差")).toBeUndefined();
    expect(rowIn(anova, "攪拌")).toHaveTextContent("0.03%");

    const contribution = screen.getByRole("img", { name: "寄与率グラフ" });
    expect(within(contribution).queryByText("誤差")).not.toBeInTheDocument();
    expect(within(contribution).getByText("攪拌")).toBeInTheDocument();
  });

  test("結果がすべて同じ値だと寄与率は「-」になり、グラフの代わりに説明を表示する", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await enterResults(user, Array(9).fill("50"));

    const anova = sectionOf("分散分析表（ANOVA）");
    expect(anova).not.toHaveTextContent("NaN");
    expect(rowIn(anova, "因子A")).toHaveTextContent("-");

    expect(screen.getByRole("img", { name: "要因効果図" })).toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "寄与率グラフ" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("結果がすべて同じ値のため、寄与率は計算できません。"),
    ).toBeInTheDocument();
  });
});

describe("L9Simple: 貼り付けとリセット", () => {
  test("結果の列を Run 1 に貼ると9ランすべてに入り、分散分析表が出る", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user);

    await user.click(screen.getByLabelText("Run 1:"));
    await user.paste(`結果\r\n${RESULTS.join("\r\n")}\r\n`);

    expect(screen.getByLabelText("Run 1:")).toHaveValue(Number(RESULTS[0]));
    expect(screen.getByLabelText("Run 9:")).toHaveValue(Number(RESULTS[8]));
    expect(
      screen.getByRole("heading", { name: "分散分析表（ANOVA）" }),
    ).toBeInTheDocument();
  });

  test("値をリセットすると結果だけ消え、因子の定義は残る", async () => {
    const user = userEvent.setup();
    render(<L9Simple />);
    await defineFactors(user);
    await user.click(screen.getByLabelText("Run 1:"));
    await user.paste(RESULTS.join("\n"));

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    for (const input of screen.getAllByPlaceholderText("結果値")) {
      expect(input).toHaveValue(null);
    }
    expect(
      screen.queryByRole("heading", { name: "分散分析表（ANOVA）" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByPlaceholderText("因子名 (例: 温度)")[0]).toHaveValue("温度");
  });
});
