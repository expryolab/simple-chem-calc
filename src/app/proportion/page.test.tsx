import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

const ROWS = [
  { title: "水", value: "12.5" },
  { title: "エタノール", value: "7.5" },
  { title: "グリセリン", value: "5" },
];

describe("実量 → % ページ", () => {
  test("3項目の実量から合計と割合を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    for (const [i, row] of ROWS.entries()) {
      await user.type(screen.getByLabelText(`${i + 1}行目の項目名`), row.title);
      await user.type(screen.getByLabelText(`${i + 1}行目の値`), row.value);
    }
    await user.click(screen.getByRole("button", { name: "%に変換" }));

    expect(await screen.findByText("合計: 25")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "水割合: 50.0%",
      "エタノール割合: 30.0%",
      "グリセリン割合: 20.0%",
    ]);
  });

  test("入力ボックスの追加と削除ができる", async () => {
    const user = userEvent.setup();
    render(<Page />);

    expect(screen.getAllByLabelText(/行目の値$/)).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "入力ボックスを追加" }));
    expect(screen.getAllByLabelText(/行目の値$/)).toHaveLength(4);
    await user.click(screen.getByRole("button", { name: "1行目を削除" }));
    expect(screen.getAllByLabelText(/行目の値$/)).toHaveLength(3);
  });

  test("数値以外の値はエラーを出して計算しない", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("1行目の値"), "abc");
    await user.click(screen.getByRole("button", { name: "%に変換" }));

    expect(await screen.findAllByText("半角数字のみです。")).toHaveLength(3);
    expect(screen.queryByText(/^合計:/)).not.toBeInTheDocument();
  });
});
