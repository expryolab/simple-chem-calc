import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Page from "./page";

const inputFormula = (value: string) =>
  fireEvent.change(screen.getByLabelText("化学式"), { target: { value } });

describe("モル質量計算ページ", () => {
  test("化学式からモル質量と元素ごとの内訳を表示する", () => {
    render(<Page />);
    inputFormula("Ca(OH)2");

    expect(screen.getByText("74.09 g/mol")).toBeInTheDocument();
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent("O 酸素15.999232.0043.19");
  });

  test("未入力ではエラーも結果も表示しない", () => {
    render(<Page />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("読み取れない式はエラーを表示し、前の結果を消す", () => {
    render(<Page />);
    inputFormula("NaCl");
    inputFormula("NaXx");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "「Xx」という元素記号はありません",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("質量数で計算した元素があれば知らせる", () => {
    render(<Page />);
    inputFormula("TcO2");
    expect(screen.getByText(/質量数で計算しています/)).toHaveTextContent("Tc");
  });
});
