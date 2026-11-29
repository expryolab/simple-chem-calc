import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

const ROWS = [
  { title: "カーボンブラック", value: "125" },
  { title: "硫黄", value: "5" },
  { title: "ステアリン酸", value: "2.5" },
];

type User = ReturnType<typeof userEvent.setup>;

const enterRows = async (user: User) => {
  // 初期表示は2行なので1行追加する
  await user.click(screen.getByRole("button", { name: "入力ボックスを追加" }));
  for (const [i, row] of ROWS.entries()) {
    await user.type(screen.getByLabelText(`${i + 1}行目の項目名`), row.title);
    await user.type(screen.getByLabelText(`${i + 1}行目の数量`), row.value);
  }
};

describe("重量部(phr)計算ページ", () => {
  test("天然ゴム 250 を基準に phr と割合を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("基準の項目名"), "天然ゴム");
    await user.type(screen.getByLabelText("基準の数量(=100)"), "250");
    await enterRows(user);
    await user.click(screen.getByRole("button", { name: "phrを計算" }));

    expect(await screen.findByText("基準: 天然ゴム = 100")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "天然ゴムphr: 100.065.4%",
      "カーボンブラックphr: 50.032.7%",
      "硫黄phr: 2.01.3%",
      "ステアリン酸phr: 1.00.7%",
    ]);
  });

  test("基準が未入力ならエラーを表示し、結果は出さない", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await enterRows(user);
    await user.click(screen.getByRole("button", { name: "phrを計算" }));

    expect(
      await screen.findByText("基準の項目名と数量を入力してください。"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });

  test("基準の数量が 0 ならエラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("基準の項目名"), "天然ゴム");
    await user.type(screen.getByLabelText("基準の数量(=100)"), "0");
    await enterRows(user);
    await user.click(screen.getByRole("button", { name: "phrを計算" }));

    expect(
      await screen.findByText("基準の数量には0以外の数値を入力してください。"),
    ).toBeInTheDocument();
  });
});
