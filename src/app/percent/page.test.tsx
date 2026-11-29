import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

describe("濃度計算ページ", () => {
  test("食塩 10 g・水 90 g で 10.0% と ppm を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    expect(
      screen.getByText("(入力後に計算ボタンを押してください。)"),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("溶質の量："), "10");
    await user.type(screen.getByLabelText("溶媒の量："), "90");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(screen.getByText("濃度:").parentElement).toHaveTextContent(
      "濃度: 10.0%",
    );
    expect(screen.getByText("ppm:").parentElement).toHaveTextContent(
      "ppm: 100000.0 ppm",
    );
  });

  test("溶質を mg にすると g に換算して計算する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("溶質の量："), "500");
    await user.selectOptions(screen.getByLabelText("溶質の単位"), "mg");
    await user.type(screen.getByLabelText("溶媒の量："), "99.5");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(screen.getByText("濃度:").parentElement).toHaveTextContent(
      "濃度: 0.500%",
    );
  });

  test("未入力・全角数字はエラーメッセージを出す", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("溶媒の量："), "９０");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(await screen.findByText("入力は必須です")).toBeInTheDocument();
    expect(screen.getByText("半角数字のみです")).toBeInTheDocument();
    expect(screen.queryByText("濃度:")).not.toBeInTheDocument();
  });
});
