import { render, screen, within } from "@testing-library/react";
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
    const items = within(
      screen.getByRole("list", { name: "計算結果" }),
    ).getAllByRole("listitem");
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
    expect(screen.queryByRole("list", { name: "計算結果" })).not.toBeInTheDocument();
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

  test("値をリセットすると基準・項目・数量と計算結果が消え、行数は残る", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("基準の項目名"), "天然ゴム");
    await user.type(screen.getByLabelText("基準の数量(=100)"), "250");
    await enterRows(user);
    await user.click(screen.getByRole("button", { name: "phrを計算" }));
    expect(await screen.findByText("基準: 天然ゴム = 100")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    expect(screen.getByLabelText("基準の項目名")).toHaveValue("");
    expect(screen.getByLabelText("基準の数量(=100)")).toHaveValue("");
    const titles = screen.getAllByLabelText(/行目の項目名$/);
    const values = screen.getAllByLabelText(/行目の数量$/);
    expect(values).toHaveLength(3);
    for (const input of [...titles, ...values]) {
      expect(input).toHaveValue("");
    }
    expect(screen.queryByText(/^基準:/)).not.toBeInTheDocument();
  });

  test("基準エラーの表示中にリセットするとエラーも消える", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await enterRows(user);
    await user.click(screen.getByRole("button", { name: "phrを計算" }));
    expect(
      await screen.findByText("基準の項目名と数量を入力してください。"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "値をリセット" }));
    expect(
      screen.queryByText("基準の項目名と数量を入力してください。"),
    ).not.toBeInTheDocument();
  });

  describe("Excel からの貼り付け", () => {
    test("2 列を貼ると見出し行を飛ばして項目・数量に入り、足りない行は追加される", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.type(screen.getByLabelText("基準の項目名"), "天然ゴム");
      await user.type(screen.getByLabelText("基準の数量(=100)"), "250");
      await user.click(screen.getByLabelText("1行目の項目名"));
      await user.paste(
        "配合剤\t数量\r\nカーボンブラック\t125\r\n硫黄\t5\r\nステアリン酸\t2.5\r\n",
      );

      expect(screen.getAllByLabelText(/行目の数量$/)).toHaveLength(3);
      expect(screen.getByLabelText("1行目の項目名")).toHaveValue("カーボンブラック");
      expect(screen.getByLabelText("3行目の項目名")).toHaveValue("ステアリン酸");
      expect(screen.getByLabelText("3行目の数量")).toHaveValue("2.5");

      await user.click(screen.getByRole("button", { name: "phrを計算" }));
      expect(await screen.findByText("phr: 50.0")).toBeInTheDocument();
    });

    test("1 列を数量列に貼るとフォーカス行から上書きし、項目名は残る", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.type(screen.getByLabelText("2行目の項目名"), "硫黄");
      await user.click(screen.getByLabelText("2行目の数量"));
      await user.paste("1,250\n30\n");

      expect(screen.getByLabelText("1行目の数量")).toHaveValue("");
      expect(screen.getByLabelText("2行目の項目名")).toHaveValue("硫黄");
      expect(screen.getByLabelText("2行目の数量")).toHaveValue("1250");
      expect(screen.getByLabelText("3行目の数量")).toHaveValue("30");
    });

    test("単一セルは通常どおり貼り付けられる", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("1行目の数量"));
      await user.paste("12.5");
      expect(screen.getByLabelText("1行目の数量")).toHaveValue("12.5");
    });
  });
});
