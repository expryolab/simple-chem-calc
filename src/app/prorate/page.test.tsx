import { render, screen, within } from "@testing-library/react";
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
    const items = within(
      screen.getByRole("list", { name: "計算結果" }),
    ).getAllByRole("listitem");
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

  test("値をリセットすると希望合計量・項目・割合と計算結果が消え、行数は残る", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("希望合計量"), "500");
    for (const [i, row] of ROWS.entries()) {
      await user.type(screen.getByLabelText(`${i + 1}行目の項目名`), row.title);
      await user.type(screen.getByLabelText(`${i + 1}行目の割合`), row.percent);
    }
    await user.click(screen.getByRole("button", { name: "実量に変換" }));
    expect(await screen.findByText("ほしい合計量: 500")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "入力ボックスを追加" }));

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    expect(screen.getByLabelText("希望合計量")).toHaveValue("");
    const titles = screen.getAllByLabelText(/行目の項目名$/);
    const percents = screen.getAllByLabelText(/行目の割合$/);
    expect(percents).toHaveLength(4);
    for (const input of [...titles, ...percents]) {
      expect(input).toHaveValue("");
    }
    expect(screen.queryByText(/^ほしい合計量:/)).not.toBeInTheDocument();
  });

  describe("Excel からの貼り付け", () => {
    test("2 列を貼ると見出し行を飛ばし、% 付きのセルも読み取って足りない行を追加する", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("1行目の項目名"));
      await user.paste("成分\t配合率\r\n水\t60%\r\nエタノール\t25\r\nグリセリン\t10.0%\r\n塩\t5％\r\n");

      expect(screen.getAllByLabelText(/行目の割合$/)).toHaveLength(4);
      expect(screen.getByLabelText("1行目の項目名")).toHaveValue("水");
      expect(screen.getByLabelText("1行目の割合")).toHaveValue("60");
      expect(screen.getByLabelText("3行目の割合")).toHaveValue("10.0");
      expect(screen.getByLabelText("4行目の項目名")).toHaveValue("塩");
      expect(screen.getByLabelText("4行目の割合")).toHaveValue("5");

      await user.type(screen.getByLabelText("希望合計量"), "200");
      await user.click(screen.getByRole("button", { name: "実量に変換" }));
      expect(await screen.findByText("ほしい合計量: 200")).toBeInTheDocument();
      expect(screen.getByText("実量: 120.00")).toBeInTheDocument();
    });

    test("1 列を割合列に貼るとフォーカス行から上書きし、項目名は残る", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.type(screen.getByLabelText("2行目の項目名"), "水");
      await user.click(screen.getByLabelText("2行目の割合"));
      await user.paste("70%\n30%\n");

      expect(screen.getByLabelText("1行目の割合")).toHaveValue("");
      expect(screen.getByLabelText("2行目の項目名")).toHaveValue("水");
      expect(screen.getByLabelText("2行目の割合")).toHaveValue("70");
      expect(screen.getByLabelText("3行目の割合")).toHaveValue("30");
    });

    test("単一セルは通常どおり貼り付けられる", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("1行目の割合"));
      await user.paste("12.5");
      expect(screen.getByLabelText("1行目の割合")).toHaveValue("12.5");
    });
  });
});
