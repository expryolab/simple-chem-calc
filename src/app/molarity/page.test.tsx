import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

describe("モル濃度計算ページ", () => {
  test("NaCl 5.85 g・58.44 g/mol・1000 mL で mol/L と mM を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("質量 (g)："), "5.85");
    await user.type(screen.getByLabelText("分子量 (g/mol)："), "58.44");
    await user.type(screen.getByLabelText("溶液量 (mL)："), "1000");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    const [molPerL, mM] = await screen.findAllByText("モル濃度:");
    expect(molPerL.parentElement).toHaveTextContent("モル濃度: 0.100 mol/L");
    expect(mM.parentElement).toHaveTextContent("モル濃度: 100.1 mmol/L (mM)");
  });

  test("分子量が 0 ならエラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("質量 (g)："), "5.85");
    await user.type(screen.getByLabelText("分子量 (g/mol)："), "0");
    await user.type(screen.getByLabelText("溶液量 (mL)："), "1000");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(
      await screen.findByText("分子量が0のため計算できません。"),
    ).toBeInTheDocument();
    expect(screen.queryByText("モル濃度:")).not.toBeInTheDocument();
  });

  test("全角数字は半角数字エラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.type(screen.getByLabelText("質量 (g)："), "５.８５");
    await user.type(screen.getByLabelText("分子量 (g/mol)："), "58.44");
    await user.type(screen.getByLabelText("溶液量 (mL)："), "1000");
    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(await screen.findByText("半角数字のみです")).toBeInTheDocument();
  });
});
