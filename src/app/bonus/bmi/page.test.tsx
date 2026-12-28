import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Page from "./page";

const input = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("BMI ページ", () => {
  test("身長と体重から BMI・判定・標準体重を表示し、該当する行を強調する", () => {
    render(<Page />);
    input("身長 (cm)", "170");
    input("体重 (kg)", "65");

    expect(screen.getByText("22.4")).toBeTruthy();
    expect(screen.getByText("63.6 kg")).toBeTruthy();
    const current = screen
      .getAllByRole("row")
      .filter((r) => r.getAttribute("aria-current") === "true");
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain("普通体重");
    expect(current[0].textContent).toContain("53.5 〜 72.3 未満");
  });

  test("身長だけでも標準体重を表示する", () => {
    render(<Page />);
    input("身長 (cm)", "160");
    expect(screen.getByText("56.3 kg")).toBeTruthy();
  });

  test("m で入力した身長や数字以外はエラーにする", () => {
    render(<Page />);
    input("身長 (cm)", "1.7");
    input("体重 (kg)", "abc");
    expect(screen.getByText("100 〜 250 の範囲で入力してください")).toBeTruthy();
    expect(screen.getByText("半角数字のみです")).toBeTruthy();
    expect(screen.queryByText("標準体重")).toBeNull();
  });
});
