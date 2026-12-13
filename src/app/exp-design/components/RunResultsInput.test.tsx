import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React, { useState } from "react";
import { describe, expect, test } from "vitest";
import { pasteRunResults, RunResultsInput, type RunResult } from "./RunResultsInput";

describe("pasteRunResults", () => {
  const empty = (): RunResult[] => Array(4).fill(null);

  test("単一セルなら null を返して通常の貼り付けに任せる", () => {
    expect(pasteRunResults(empty(), 0, "12.5")).toBeNull();
  });

  test("見出し行を飛ばし、指定 Run から下へ入れる", () => {
    expect(pasteRunResults(empty(), 1, "結果\r\n10\r\n20\r\n")).toEqual([null, 10, 20, null]);
  });

  test("複数列は最後の列を使い、ラン数を超えた分は捨てる", () => {
    expect(pasteRunResults(empty(), 2, "3\t1,200\n4\t35.5\n5\t99\n")).toEqual([
      null,
      null,
      1200,
      35.5,
    ]);
  });
});

const Harness = ({ initial }: { initial: RunResult[] }) => {
  const [results, setResults] = useState<RunResult[]>(initial);
  return <RunResultsInput idPrefix="t" results={results} onChange={setResults} />;
};

describe("RunResultsInput", () => {
  test("貼り付けで複数の Run にまとめて入る", async () => {
    const user = userEvent.setup();
    render(<Harness initial={[null, null, null]} />);

    await user.click(screen.getByLabelText("Run 1:"));
    await user.paste("1\n2\n3\n");

    expect(screen.getByLabelText("Run 1:")).toHaveValue(1);
    expect(screen.getByLabelText("Run 3:")).toHaveValue(3);
  });

  test("値をリセットすると全 Run が空になり、ラン数は変わらない", async () => {
    const user = userEvent.setup();
    render(<Harness initial={[1, 2, 3]} />);

    await user.click(screen.getByRole("button", { name: "値をリセット" }));

    const inputs = screen.getAllByPlaceholderText("結果値");
    expect(inputs).toHaveLength(3);
    for (const input of inputs) expect(input).toHaveValue(null);
  });
});
