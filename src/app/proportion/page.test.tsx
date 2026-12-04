import { render, screen, within } from "@testing-library/react";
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
    const items = within(
      screen.getByRole("list", { name: "計算結果" }),
    ).getAllByRole("listitem");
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

  test("値をリセットすると行数はそのままで入力と計算結果が消える", async () => {
    const user = userEvent.setup();
    render(<Page />);

    for (const [i, row] of ROWS.entries()) {
      await user.type(screen.getByLabelText(`${i + 1}行目の項目名`), row.title);
      await user.type(screen.getByLabelText(`${i + 1}行目の値`), row.value);
    }
    await user.click(screen.getByRole("button", { name: "%に変換" }));
    expect(await screen.findByText("合計: 25")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "入力ボックスを追加" }));

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    const titles = screen.getAllByLabelText(/行目の項目名$/);
    const values = screen.getAllByLabelText(/行目の値$/);
    expect(values).toHaveLength(4);
    for (const input of [...titles, ...values]) {
      expect(input).toHaveValue("");
    }
    expect(screen.queryByText(/^合計:/)).not.toBeInTheDocument();
  });

  test("数値以外の値はエラーを出して計算しない", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("1行目の値"), "abc");
    await user.click(screen.getByRole("button", { name: "%に変換" }));

    expect(await screen.findAllByText("半角数字のみです。")).toHaveLength(3);
    expect(screen.queryByText(/^合計:/)).not.toBeInTheDocument();
  });

  describe("Excel からの貼り付け", () => {
    test("2 列を貼ると見出し行を飛ばして項目・値に入り、足りない行は追加される", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("1行目の項目名"));
      await user.paste(
        "成分\t重量\r\n水\t1,200\r\nエタノール\t500\r\nグリセリン\t200\r\n塩\t100\r\n",
      );

      expect(screen.getAllByLabelText(/行目の値$/)).toHaveLength(4);
      expect(screen.getByLabelText("1行目の項目名")).toHaveValue("水");
      expect(screen.getByLabelText("1行目の値")).toHaveValue("1200");
      expect(screen.getByLabelText("4行目の項目名")).toHaveValue("塩");
      expect(screen.getByLabelText("4行目の値")).toHaveValue("100");

      await user.click(screen.getByRole("button", { name: "%に変換" }));
      expect(await screen.findByText("合計: 2000")).toBeInTheDocument();
    });

    test("1 列を値列に貼るとフォーカス行から上書きし、項目名は残る", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.type(screen.getByLabelText("2行目の項目名"), "水");
      await user.type(screen.getByLabelText("2行目の値"), "999");
      await user.click(screen.getByLabelText("2行目の値"));
      await user.paste("10\n20\n");

      expect(screen.getByLabelText("1行目の値")).toHaveValue("");
      expect(screen.getByLabelText("2行目の項目名")).toHaveValue("水");
      expect(screen.getByLabelText("2行目の値")).toHaveValue("10");
      expect(screen.getByLabelText("3行目の値")).toHaveValue("20");
      expect(screen.getAllByLabelText(/行目の値$/)).toHaveLength(3);
    });

    test("単一セルは通常どおり貼り付けられる", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("1行目の値"));
      await user.paste("12.5");
      expect(screen.getByLabelText("1行目の値")).toHaveValue("12.5");
    });
  });
});
