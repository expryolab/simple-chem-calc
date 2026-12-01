import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { PeriodicTable } from "./PeriodicTable";

/** 結果欄の dt に対応する dd の文字列 */
const detailValue = (label: string): string | null | undefined =>
  screen.getByText(label, { selector: "dt" }).nextElementSibling?.textContent;

describe("周期表", () => {
  test("118元素のボタンを表示し、初期状態では案内を表示する", () => {
    render(<PeriodicTable />);
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(118);
    expect(
      screen.getByText("元素をクリックすると原子量などを表示します。"),
    ).toBeInTheDocument();
  });

  test("元素をクリックすると詳細を表示する", async () => {
    const user = userEvent.setup();
    render(<PeriodicTable />);

    const fe = screen.getByRole("button", { name: "26 Fe 鉄" });
    await user.click(fe);

    expect(fe).toHaveAttribute("aria-pressed", "true");
    expect(detailValue("元素名")).toBe("鉄");
    expect(detailValue("原子番号")).toBe("26");
    expect(detailValue("原子量")).toBe("55.845");
    expect(detailValue("分類")).toBe("遷移元素（4周期8族）");
  });

  test("別の元素を選ぶと選択が切り替わる", async () => {
    const user = userEvent.setup();
    render(<PeriodicTable />);

    await user.click(screen.getByRole("button", { name: "26 Fe 鉄" }));
    await user.click(screen.getByRole("button", { name: "8 O 酸素" }));

    expect(screen.getByRole("button", { name: "26 Fe 鉄" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(detailValue("元素名")).toBe("酸素");
    expect(detailValue("分類")).toBe("非金属（2周期16族）");
  });

  test("安定同位体のない元素は質量数として表示する", async () => {
    const user = userEvent.setup();
    render(<PeriodicTable />);

    await user.click(screen.getByRole("button", { name: "43 Tc テクネチウム" }));

    expect(detailValue("質量数")).toContain("[97]");
    expect(
      screen.getByRole("button", { name: "質量数をコピー" }),
    ).toBeInTheDocument();
  });

  test("原子量をクリップボードにコピーする", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    render(<PeriodicTable />);

    await user.click(screen.getByRole("button", { name: "11 Na ナトリウム" }));
    await user.click(screen.getByRole("button", { name: "原子量をコピー" }));

    expect(writeText).toHaveBeenCalledWith("22.990");
    expect(screen.getByRole("status")).toHaveTextContent("コピーしました");

    // 別の元素に切り替えると表示が消える
    await user.click(screen.getByRole("button", { name: "17 Cl 塩素" }));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  test("コピーに失敗したらメッセージを表示する", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("denied"),
    );
    render(<PeriodicTable />);

    await user.click(screen.getByRole("button", { name: "1 H 水素" }));
    await user.click(screen.getByRole("button", { name: "原子量をコピー" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "コピーできませんでした",
    );
  });
});
