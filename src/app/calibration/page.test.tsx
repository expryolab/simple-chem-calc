import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

/** regression.test.ts と同じダミーデータ（a = 0.198, b = 0.008） */
const STANDARDS = [
  ["0", "0.01"],
  ["1", "0.21"],
  ["2", "0.39"],
  ["3", "0.61"],
  ["4", "0.80"],
];

type User = ReturnType<typeof userEvent.setup>;

/** 初期表示の5行に標準液を入力する */
const fillStandards = async (user: User, rows: string[][] = STANDARDS) => {
  for (const [i, [x, y]] of rows.entries()) {
    await user.type(screen.getByLabelText(`標準液${i + 1}の濃度`), x);
    await user.type(screen.getByLabelText(`標準液${i + 1}の測定値`), y);
  }
};

/** 結果欄の dt に対応する dd の文字列 */
const resultValue = (label: string): string | null | undefined =>
  screen.getByText(label).nextElementSibling?.textContent;

const submit = (user: User) =>
  user.click(screen.getByRole("button", { name: "検量線を作成" }));

describe("検量線作成ページ", () => {
  test("初期表示では結果の案内のみ表示する", () => {
    render(<Page />);
    expect(
      screen.getByText("(入力後に「検量線を作成」ボタンを押してください。)"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  test("回帰式の係数・R²・σ・LOD/LOQ とグラフを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fillStandards(user);
    // 試料は使わないので空行を削除する
    await user.click(screen.getByRole("button", { name: "試料1を削除" }));
    await submit(user);

    expect(await screen.findByText("傾き a")).toBeInTheDocument();
    expect(resultValue("傾き a")).toBe("0.198");
    expect(resultValue("切片 b")).toBe("0.008");
    expect(resultValue("残差標準偏差 σ")).toBe("0.009661");
    expect(resultValue("検出下限 LOD")).toBe("0.161");
    expect(resultValue("定量下限 LOQ")).toBe("0.4879");
    // R² の dt は KaTeX を含み getByText で引けないので、値で直接確認する
    expect(screen.getByText("0.99929")).toBeInTheDocument();

    expect(
      screen.getByRole("img", { name: "検量線グラフ: y = 0.198x + 0.008" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("試料の濃度を逆算し、範囲外・LOQ未満に注記を付ける", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fillStandards(user);
    await user.click(screen.getByRole("button", { name: "試料を追加" }));
    await user.click(screen.getByRole("button", { name: "試料を追加" }));
    await user.type(screen.getByLabelText("試料1の名前"), "検体A");
    await user.type(screen.getByLabelText("試料1の測定値"), "0.5");
    // 試料2は名前を空にして既定名「試料2」になることを確認する
    await user.type(screen.getByLabelText("試料2の測定値"), "1.0");
    await user.type(screen.getByLabelText("試料3の測定値"), "0.05");
    await submit(user);

    const rowA = (await screen.findByText("検体A")).closest("tr");
    expect(rowA).toHaveTextContent("2.485");
    expect(rowA).not.toHaveTextContent("※");

    const row2 = screen.getByText("試料2").closest("tr");
    expect(row2).toHaveTextContent("5.01");
    expect(row2).toHaveTextContent("※検量線の範囲外");

    const row3 = screen.getByText("試料3").closest("tr");
    expect(row3).toHaveTextContent("0.2121");
    expect(row3).toHaveTextContent("※LOQ未満");

    // 結果表の見出しに横軸ラベルを使う
    expect(
      screen.getByRole("columnheader", { name: "濃度 (mg/L)" }),
    ).toBeInTheDocument();
  });

  test("原点通過にすると切片を表示しない", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.click(
      screen.getByRole("checkbox", { name: "原点を通る直線にする（切片 0）" }),
    );
    await fillStandards(user);
    await user.click(screen.getByRole("button", { name: "試料1を削除" }));
    await submit(user);

    expect(await screen.findByText("傾き a")).toBeInTheDocument();
    expect(resultValue("傾き a")).toBe("0.2007");
    expect(screen.queryByText("切片 b")).not.toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "検量線グラフ: y = 0.2007x" }),
    ).toBeInTheDocument();
  });

  test("切片ありで標準液が2点ならエラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole("button", { name: "標準液3を削除" }));
    }
    await fillStandards(user, STANDARDS.slice(0, 2));
    await user.click(screen.getByRole("button", { name: "試料1を削除" }));
    await submit(user);

    expect(
      await screen.findByText("標準液は3点以上入力してください。"),
    ).toBeInTheDocument();
    expect(screen.queryByText("傾き a")).not.toBeInTheDocument();
  });

  test("標準液を1点まで減らすと入力エラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    for (let i = 0; i < 4; i++) {
      await user.click(screen.getByRole("button", { name: "標準液2を削除" }));
    }
    await fillStandards(user, STANDARDS.slice(0, 1));
    await user.click(screen.getByRole("button", { name: "試料1を削除" }));
    await submit(user);

    expect(
      await screen.findByText("標準液は2点以上入力してください"),
    ).toBeInTheDocument();
  });

  test("未入力・全角数字は入力エラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fillStandards(user, STANDARDS.slice(0, 4));
    await user.type(screen.getByLabelText("標準液5の濃度"), "４");
    await submit(user);

    expect(await screen.findByText("半角数字のみです")).toBeInTheDocument();
    // 標準液5の測定値と試料1の測定値が未入力
    expect(screen.getAllByText("入力は必須です")).toHaveLength(2);
    expect(screen.queryByText("傾き a")).not.toBeInTheDocument();
  });

  test("応答値はマイナスを入力できる（ブランク補正）", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fillStandards(user, [
      ["0", "-0.02"],
      ["1", "0.18"],
      ["2", "0.38"],
      ["3", "0.58"],
      ["4", "0.78"],
    ]);
    await user.click(screen.getByRole("button", { name: "試料1を削除" }));
    await submit(user);

    expect(await screen.findByText("傾き a")).toBeInTheDocument();
    expect(resultValue("傾き a")).toBe("0.2");
    expect(resultValue("切片 b")).toBe("-0.02");
    expect(
      screen.getByRole("img", { name: "検量線グラフ: y = 0.2x - 0.02" }),
    ).toBeInTheDocument();
  });

  test("値をリセットすると標準液・試料と計算結果が消え、設定と行数は残る", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.click(screen.getByLabelText("原点を通る直線にする（切片 0）"));
    await fillStandards(user);
    await user.type(screen.getByLabelText("試料1の名前"), "A");
    await user.type(screen.getByLabelText("試料1の測定値"), "0.3");
    await submit(user);
    expect(await screen.findByText("傾き a")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    const inputs = [
      ...screen.getAllByLabelText(/^標準液\d+の(濃度|測定値)$/),
      ...screen.getAllByLabelText(/^試料\d+の(名前|測定値)$/),
    ];
    expect(inputs).toHaveLength(12);
    for (const input of inputs) expect(input).toHaveValue("");
    expect(screen.getByLabelText("原点を通る直線にする（切片 0）")).toBeChecked();
    expect(screen.getByLabelText("横軸（濃度）の名前と単位")).toHaveValue("濃度 (mg/L)");
    expect(screen.queryByText("傾き a")).not.toBeInTheDocument();
  });

  describe("Excel からの貼り付け", () => {
    test("標準液に 2 列を貼ると見出し行を飛ばし、足りない行を追加する", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("標準液1の濃度"));
      await user.paste(
        "濃度 (mg/L)\t吸光度\r\n0\t-0.002\r\n1\t0.21\r\n2\t0.39\r\n3\t0.61\r\n4\t0.80\r\n5\t1.01\r\n",
      );

      expect(screen.getAllByLabelText(/^標準液\d+の濃度$/)).toHaveLength(6);
      expect(screen.getByLabelText("標準液1の濃度")).toHaveValue("0");
      expect(screen.getByLabelText("標準液1の測定値")).toHaveValue("-0.002");
      expect(screen.getByLabelText("標準液6の濃度")).toHaveValue("5");
      expect(screen.getByLabelText("標準液6の測定値")).toHaveValue("1.01");
    });

    test("標準液の測定値列に 1 列を貼るとフォーカス行から上書きし、濃度は残る", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.type(screen.getByLabelText("標準液2の濃度"), "1");
      await user.click(screen.getByLabelText("標準液2の測定値"));
      await user.paste("0.21\n0.39\n");

      expect(screen.getByLabelText("標準液1の測定値")).toHaveValue("");
      expect(screen.getByLabelText("標準液2の濃度")).toHaveValue("1");
      expect(screen.getByLabelText("標準液2の測定値")).toHaveValue("0.21");
      expect(screen.getByLabelText("標準液3の測定値")).toHaveValue("0.39");
    });

    test("試料に「試料名・測定値」の 2 列を貼ると行を追加して入る", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("試料1の名前"));
      await user.paste("試料\t吸光度\nA\t0.30\nB\t0.55\n");

      expect(screen.getAllByLabelText(/^試料\d+の名前$/)).toHaveLength(2);
      expect(screen.getByLabelText("試料1の名前")).toHaveValue("A");
      expect(screen.getByLabelText("試料1の測定値")).toHaveValue("0.30");
      expect(screen.getByLabelText("試料2の名前")).toHaveValue("B");
      expect(screen.getByLabelText("試料2の測定値")).toHaveValue("0.55");
    });

    test("単一セルは通常どおり貼り付けられる", async () => {
      const user = userEvent.setup();
      render(<Page />);

      await user.click(screen.getByLabelText("標準液1の測定値"));
      await user.paste("0.123");
      expect(screen.getByLabelText("標準液1の測定値")).toHaveValue("0.123");
    });
  });
});
