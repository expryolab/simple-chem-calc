import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import Page from "./page";

type User = ReturnType<typeof userEvent.setup>;

const fill = async (
  user: User,
  volume: string,
  desiredConc: string,
  stockConc: string,
) => {
  await user.type(screen.getByLabelText("希望する溶液の量："), volume);
  await user.type(screen.getByLabelText("希望する溶液の濃度(%)："), desiredConc);
  await user.type(screen.getByLabelText("原液の濃度(%)："), stockConc);
  await user.click(screen.getByRole("button", { name: "濃度を計算" }));
};

describe("希釈計算ページ", () => {
  test("10% 食塩水から 0.9% を 1000 作るときの原液量・希釈液量を表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fill(user, "1000", "0.9", "10");

    expect(await screen.findByText("必要な原液量: 90.0")).toBeInTheDocument();
    expect(screen.getByText("必要な希釈液量: 910.0")).toBeInTheDocument();
    expect(
      screen.queryByText("(入力後に計算ボタンを押してください。)"),
    ).not.toBeInTheDocument();
  });

  test("原液が希釈後より薄いとエラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await fill(user, "100", "20", "10");

    expect(
      await screen.findByText("原液の濃度が希釈後より低いため計算できません。"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^必要な原液量/)).not.toBeInTheDocument();
  });

  test("未入力の項目には必須エラーを表示する", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.click(screen.getByRole("button", { name: "濃度を計算" }));

    expect(await screen.findAllByText("入力は必須です")).toHaveLength(3);
  });
});
