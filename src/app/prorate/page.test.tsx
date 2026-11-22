import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

const ROWS = [
  { title: "水", percent: "70" },
  { title: "エタノール", percent: "25" },
  { title: "グリセリン", percent: "5" },
];

describe("% → 実量 ページ", () => {
  test("希望合計量と割合から各項目の実量を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("希望合計量"), "500");
    for (const [i, row] of ROWS.entries()) {
      await user.type(screen.getByLabelText(`${i + 1}行目の項目名`), row.title);
      await user.type(screen.getByLabelText(`${i + 1}行目の割合`), row.percent);
    }
    await user.click(screen.getByRole("button", { name: "実量に変換" }));

    expect(await screen.findByText("ほしい合計量: 500")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "水割合: 70.0%実量: 350.00",
      "エタノール割合: 25.0%実量: 125.00",
      "グリセリン割合: 5.0%実量: 25.00",
    ]);
  });

  test("割合が未入力ならエラーを出して計算しない", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("希望合計量"), "500");
    await user.click(screen.getByRole("button", { name: "実量に変換" }));

    expect(await screen.findAllByText("半角数字のみです。")).toHaveLength(3);
    expect(screen.queryByText(/^ほしい合計量:/)).not.toBeInTheDocument();
  });
});
