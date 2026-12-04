"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MdOutlineCancel } from "react-icons/md";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { calcAmounts, type ProrateResult } from "./calc";
import { SpreadsheetPasteNote } from "@/components/ui/SpreadsheetPasteNote";
import { createTitleValuePasteHandler } from "@/utils/titleValuePaste";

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
  const [desiredTotal, setDesiredTotal] = useState<string>("");
  const [result, setResult] = useState<ProrateResult>({
    desiredTotal: 0,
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
    }, // 初期状態で3つの入力ボックスを設定
  });

  const { fields, append, remove } = useFieldArray<FormValues, "inputs", "id">({
    control, // useFormから取得したcontrolを渡す
    name: "inputs", // 配列の名前
  });
  const onSubmit: SubmitHandler<FormValues> = (data) => {
    setResult(
      calcAmounts(
        Number(desiredTotal),
        data.inputs.map((item) => ({
          title: item.inputTitle,
          percent: Number(item.inputValue),
        })),
      ),
    );
  };

  const addInput = () => {
    // 新しい入力ボックスを追加
    append({ inputTitle: "", inputValue: "" });
  };

  // 希望合計量も含め、行数はそのままに全ボックスの値と計算結果・エラー表示を消す
  const resetInputs = () => {
    setDesiredTotal("");
    reset({
      inputs: getValues("inputs").map(() => ({ inputTitle: "", inputValue: "" })),
    });
    setResult({ desiredTotal: 0, items: [] });
  };

  // Excel 等からコピーした複数セルを、フォーカス行から下へ上書きで流し込む
  // （% 表示のセルは「25%」としてコピーされるので % を外して読む）
  const handlePaste = createTitleValuePasteHandler({
    getValues,
    setValue,
    append,
    stripPercent: true,
  });

  const removeInput = (index: number) => {
    //指定した入力ボックスを削除
    remove(index);
  };

  return (
    <>
      <SpreadsheetPasteNote
        columnsLabel="「項目・%」の2列（または%だけの1列）"
        valueRule="%は半角の数字のみ読み取ります（「25%」のような%付きや桁区切りの「,」は可）。「25 g」や全角数字などの行は読み飛ばされます。"
      />
      <div className="flex flex-col md:flex-row">
        <div>
          <div className="mb-4">
            <label
              htmlFor="desiredTotal"
              className="font-bold border-b-[3px] border-black inline-block mb-2 w-46 mr-2"
            >
              希望合計量
            </label>
            <input
              id="desiredTotal"
              className="border border-gray-900 border-solid rounded-lg w-36"
              value={desiredTotal}
              onChange={(e) => setDesiredTotal(e.target.value)}
            />
          </div>
          <div className="flex flex-row items-center my-2">
            <label className="font-bold border-b-[3px] border-black inline-block mb-2 mr-2 w-46 ">
              項目
            </label>
            <label className="font-bold border-b-[3px] border-black inline-block mb-2 w-36 ">
              %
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
                    aria-label={`${index + 1}行目の割合`}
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
              実量に変換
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
              <p className="font-bold">ほしい合計量: {result.desiredTotal}</p>
              <ul className="mt-2" aria-label="計算結果">
                {result.items.map((item, idx) => (
                  <li key={idx} className="flex flex-row space-x-2">
                    <span className="w-20 md:w-32">{item.title}</span>
                    <span className="w-24 md:w-32">
                      割合: {item.percent.toFixed(1)}%
                    </span>
                    <span className="w-28 md:w-40">実量: {item.amount.toFixed(2)}</span>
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
