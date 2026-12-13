import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { L18 } from "../anova";
import L18Simple from "./L18Simple";

/** anova.test.ts と同じ考え方のダミーデータ（効果を足し合わせただけの応答） */
const A = [-2, 2];
const B = [-3, 0, 3];
const C = [1, -2, 1];
const HIDDEN = [-1, 0, 1];
const RESULTS = L18.map((row) =>
  String(50 + A[row[0] - 1] + B[row[1] - 1] + C[row[2] - 1] + HIDDEN[row[7] - 1]),
);

type User = ReturnType<typeof userEvent.setup>;

const replaceText = async (user: User, input: HTMLElement, text: string) => {
  await user.clear(input);
  await user.type(input, text);
};

const sectionOf = (heading: string): HTMLElement =>
  screen.getByRole("heading", { name: heading }).closest("section")!;

/** 1列目のテキストで行を探す */
const rowIn = (section: HTMLElement, firstCell: string): HTMLElement =>
  within(section)
    .getAllByRole("row")
    .find((r) => r.querySelector("td")?.textContent === firstCell)!;

const cellsOf = (row: HTMLElement): string[] =>
  [...row.querySelectorAll("td")].map((td) => td.textContent ?? "");

/** 撹拌（C1）・温度（C2）・時間（C3）を定義する */
const defineFactors = async (user: User) => {
  await replaceText(user, screen.getByLabelText("2水準因子の名前"), "撹拌");
  await replaceText(user, screen.getByLabelText("2水準因子の水準1"), "なし");
  await replaceText(user, screen.getByLabelText("2水準因子の水準2"), "あり");
  await replaceText(user, screen.getByLabelText("C2の因子名"), "温度");
  await user.click(screen.getByRole("button", { name: "因子を追加" }));
  await replaceText(user, screen.getByLabelText("C3の因子名"), "時間");
};

const enterResults = async (user: User, values: string[] = RESULTS) => {
  for (const [i, v] of values.entries()) {
    await user.type(screen.getByLabelText(`Run ${i + 1}:`), v);
  }
};

describe("L18Simple", () => {
  test("初期表示は C1 の2水準因子と C2 の3水準因子で、表は L18 の水準どおりになる", () => {
    render(<L18Simple />);
    const plan = sectionOf("実験計画（L18）");

    const headers = within(plan).getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual(["Run", "因子A（C1）", "因子B（C2）"]);
    expect(cellsOf(rowIn(plan, "1"))).toEqual(["1", "水準1", "水準1"]);
    expect(cellsOf(rowIn(plan, "4"))).toEqual(["4", "水準1", "水準2"]);
    expect(cellsOf(rowIn(plan, "18"))).toEqual(["18", "水準2", "水準3"]);
    expect(within(plan).getAllByRole("row")).toHaveLength(19);
  });

  test("C1 の「使う」を外すと表から2水準因子の列が消える", async () => {
    const user = userEvent.setup();
    render(<L18Simple />);

    await user.click(screen.getByLabelText("使う"));

    const headers = within(sectionOf("実験計画（L18）"))
      .getAllByRole("columnheader")
      .map((th) => th.textContent);
    expect(headers).toEqual(["Run", "因子B（C2）"]);
    expect(screen.queryByLabelText("2水準因子の名前")).not.toBeInTheDocument();
  });

  test("3水準の因子は7つ（C8）まで追加できる", async () => {
    const user = userEvent.setup();
    render(<L18Simple />);

    const add = screen.getByRole("button", { name: "因子を追加" });
    for (let i = 0; i < 6; i++) await user.click(add);

    expect(screen.getByLabelText("C8の因子名")).toHaveValue("因子H");
    expect(add).toBeDisabled();
    expect(screen.getByText("これ以上は追加できません（L18の3水準の列は7つまで）。")).toBeInTheDocument();
  });

  test("結果を18ラン入力すると分散分析表とグラフを表示する", async () => {
    const user = userEvent.setup();
    render(<L18Simple />);

    await defineFactors(user);
    await enterResults(user, RESULTS.slice(0, 17));
    expect(screen.queryByRole("heading", { name: "分散分析表（ANOVA）" })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Run 18:"), RESULTS[17]);
    const anova = sectionOf("分散分析表（ANOVA）");
    expect(within(anova).getByText("全体平均: 50.000")).toBeInTheDocument();
    expect(cellsOf(rowIn(anova, "撹拌"))).toEqual(["撹拌", "72.000", "1", "72.000", "31.58%"]);
    expect(cellsOf(rowIn(anova, "温度"))).toEqual(["温度", "108.000", "2", "54.000", "47.37%"]);
    expect(cellsOf(rowIn(anova, "時間"))).toEqual(["時間", "36.000", "2", "18.000", "15.79%"]);
    expect(cellsOf(rowIn(anova, "誤差"))).toEqual(["誤差", "12.000", "12", "1.000", "5.26%"]);
    expect(cellsOf(rowIn(anova, "合計"))).toEqual(["合計", "228.000", "17", "-", "100.00%"]);

    expect(within(anova).getByText("水準2 (あり):")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "要因効果図" })).toBeInTheDocument();
  });

  describe("Excel からの貼り付け", () => {
    test("結果の列を Run 1 に貼ると18ランすべてに入る", async () => {
      const user = userEvent.setup();
      render(<L18Simple />);

      await defineFactors(user);
      await user.click(screen.getByLabelText("Run 1:"));
      await user.paste(`結果\r\n${RESULTS.join("\r\n")}\r\n`);

      expect(screen.getByLabelText("Run 1:")).toHaveValue(Number(RESULTS[0]));
      expect(screen.getByLabelText("Run 18:")).toHaveValue(Number(RESULTS[17]));
      expect(cellsOf(rowIn(sectionOf("分散分析表（ANOVA）"), "温度"))[1]).toBe("108.000");
    });

    test("「Run・結果」の2列を途中の Run に貼ると最後の列をその Run から入れ、あふれた分は捨てる", async () => {
      const user = userEvent.setup();
      render(<L18Simple />);

      await user.click(screen.getByLabelText("Run 17:"));
      await user.paste("17\t1,200\n18\t35.5\n19\t99\n");

      expect(screen.getByLabelText("Run 16:")).toHaveValue(null);
      expect(screen.getByLabelText("Run 17:")).toHaveValue(1200);
      expect(screen.getByLabelText("Run 18:")).toHaveValue(35.5);
    });

    test("値をリセットすると結果だけ消え、因子の定義は残る", async () => {
      const user = userEvent.setup();
      render(<L18Simple />);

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
      expect(screen.getByDisplayValue("温度")).toBeInTheDocument();
    });
  });
});
