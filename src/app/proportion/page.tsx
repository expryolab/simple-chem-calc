"use client";

import { useState, type ClipboardEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MdOutlineCancel } from "react-icons/md";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { calcProportions, type ProportionResult } from "./calc";
import {
  parseClipboardTable,
  toTitleValueRows,
} from "@/utils/clipboardTable";
import { SpreadsheetPasteNote } from "@/components/ui/SpreadsheetPasteNote";

export const schema = z.object({
  inputs: z
    .array(
      z.object({
        inputTitle: z.string(),
        inputValue: z
          .string()
          .min(1, "入力は必須です")
          .regex(/^[0-9]+(\.[0-9]+)?$/, "半角数字のみを入力してください"),
      })
    )
    .min(1, "入力フィールドは必須です"), // Yup.array().required 相当（空配列も弾く）
});

type FormValues = z.infer<typeof schema>;

const Page = () => {
  const [result, setResult] = useState<ProportionResult>({
    total: 0,
    items: [],
  });

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      inputs: [
        { inputTitle: "", inputValue: "" },
        { inputTitle: "", inputValue: "" },
        { inputTitle: "", inputValue: "" },
      ],
    }, // 初期状態で３つの入力ボックスを設定
  });

  const { fields, append, remove } = useFieldArray<FormValues, "inputs", "id">({
    control, // useFormから取得したcontrolを渡す
    name: "inputs", // 配列の名前
  });
  const onSubmit: SubmitHandler<FormValues> = (data) => {
    setResult(
      calcProportions(
        data.inputs.map((item) => ({
          title: item.inputTitle,
          value: Number(item.inputValue),
        })),
      ),
    );
  };

  const addInput = () => {
    // 新しい入力ボックスを追加
    append({ inputTitle: "", inputValue: "" });
  };

  // 行数はそのままに、全ボックスの項目・値と計算結果・エラー表示を消す
  const resetInputs = () => {
    reset({
      inputs: getValues("inputs").map(() => ({ inputTitle: "", inputValue: "" })),
    });
    setResult({ total: 0, items: [] });
  };

  const removeInput = (index: number) => {
    //指定した入力ボックスを削除
    remove(index);
  };

  // Excel 等からコピーした複数セルを、フォーカス行から下へ上書きで流し込む
  const handlePaste =
    (startIndex: number, column: "title" | "value") =>
    (e: ClipboardEvent<HTMLInputElement>) => {
      const table = parseClipboardTable(e.clipboardData.getData("text/plain"));
      if (!table) return; // 単一セルは通常の貼り付け
      e.preventDefault();

      const rows = toTitleValueRows(table, column);
      const current = getValues("inputs");
      const toAppend: FormValues["inputs"] = [];

      rows.forEach((row, i) => {
        const target = startIndex + i;
        if (target < current.length) {
          if (row.title !== undefined)
            setValue(`inputs.${target}.inputTitle`, row.title, { shouldDirty: true });
          if (row.value !== undefined)
            setValue(`inputs.${target}.inputValue`, row.value, { shouldDirty: true });
        } else {
          toAppend.push({ inputTitle: row.title ?? "", inputValue: row.value ?? "" });
        }
      });
      if (toAppend.length > 0) append(toAppend);
    };

  return (
    <>
      <SpreadsheetPasteNote />
      <div className="flex flex-col md:flex-row">
        <div>
          <div className="flex flex-row items-center my-2">
            <label className="font-bold border-b-[3px] border-black inline-block mb-2 mr-2 w-46 ">
              項目
            </label>
            <label className="font-bold border-b-[3px] border-black inline-block mb-2 w-36 ">
              値
            </label>
          </div>
          <>
            {fields.map((x, index) => (
              <div key={x.id} className="flex flex-row items-center my-2">
                <div className="mr-2">
                  <input
                    aria-label={`${index + 1}行目の項目名`}
                    className="border border-gray-900 border-solid rounded-lg w-46"
                    {...register(`inputs.${index}.inputTitle`)}
                    onPaste={handlePaste(index, "title")}
                  />
                </div>
                <div>
                  <input
                    aria-label={`${index + 1}行目の値`}
                    className="border border-gray-900 border-solid rounded-lg w-36"
                    {...register(`inputs.${index}.inputValue`)}
                    onPaste={handlePaste(index, "value")}
                  />
                  {errors.inputs?.[index]?.inputValue?.message && (
                    <p className="text-red-500">半角数字のみです。</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`${index + 1}行目を削除`}
                  className="ml-2"
                  onClick={() => removeInput(index)}
                >
                  <MdOutlineCancel size={25} />
                </button>
              </div>
            ))}
            <button
              className="border-2 border-solid border-indigo-500 rounded-lg px-4 mr-2 w-46"
              type="button"
              onClick={addInput}
            >
              入力ボックスを追加
            </button>
            <button
              className="border-2 border-solid border-indigo-500 rounded-lg px-4 w-36"
              type="submit"
              onClick={handleSubmit(onSubmit)} // ここでhandleSubmitを適用
            >
              %に変換
            </button>
            <div className="mt-2">
              <button
                className="border-2 border-solid border-red-500 rounded-lg px-4 w-46 text-red-600"
                type="button"
                onClick={resetInputs}
              >
                値をリセット
              </button>
            </div>
          </>
        </div>
        <div>
          {result.items.length > 0 && (
            <div className="mt-6 md:mt-0 md:ml-6">
              {/* 左列の見出し行と同じ高さの余白を置き、合計を入力1行目に揃える */}
              <div aria-hidden className="hidden md:flex flex-row items-center my-2">
                <span className="invisible inline-block border-b-[3px] font-bold mb-2">
                  項目
                </span>
              </div>
              <p className="font-bold my-2 flex items-center min-h-[26px]">
                合計: {result.total}
              </p>
              <ul className="mt-2" aria-label="計算結果">
                {result.items.map((item, idx) => (
                  <li key={idx} className="flex flex-row space-x-2">
                    <span className="w-32">{item.title}</span>

                    <span className="w-32">
                      割合: {item.percent.toFixed(1)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Page;
