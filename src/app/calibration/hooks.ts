import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ClipboardEvent } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import {
  inverseEstimate,
  limitOfDetection,
  limitOfQuantitation,
  linearRegression,
  type LinearFit,
  type Point,
} from "@/utils/regression";
import {
  parseClipboardTable,
  toNumberPairRows,
  toTitleValueRows,
  writePastedRows,
} from "@/utils/clipboardTable";

/** 濃度は 0 以上の半角数字 */
const concentrationString = z
  .string()
  .min(1, "入力は必須です")
  .regex(/^[0-9]+(\.[0-9]+)?$/, "半角数字のみです");

/** 応答値はブランク補正で負になりうるのでマイナスを許可 */
const responseString = z
  .string()
  .min(1, "入力は必須です")
  .regex(/^-?[0-9]+(\.[0-9]+)?$/, "半角数字のみです");

const schema = z.object({
  xLabel: z.string(),
  yLabel: z.string(),
  throughOrigin: z.boolean(),
  standards: z
    .array(z.object({ x: concentrationString, y: responseString }))
    .min(2, "標準液は2点以上入力してください"),
  samples: z.array(z.object({ name: z.string(), y: responseString })),
});

type FormValues = z.infer<typeof schema>;

type SampleResult = {
  name: string;
  y: number;
  x: number;
  /** 標準液の濃度範囲外（外挿） */
  outOfRange: boolean;
};

type CalibrationResult = {
  fit: LinearFit;
  standards: Point[];
  samples: SampleResult[];
  lod: number;
  loq: number;
  xLabel: string;
  yLabel: string;
};

type CalcState = {
  result: CalibrationResult | null;
  calcError: string | null;
};

const emptyStandard = { x: "", y: "" };
const emptySample = { name: "", y: "" };

export const useCalibrationForm = () => {
  const [calcState, setCalcState] = useState<CalcState>({
    result: null,
    calcError: null,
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
      xLabel: "濃度 (mg/L)",
      yLabel: "吸光度",
      throughOrigin: false,
      standards: Array.from({ length: 5 }, () => ({ ...emptyStandard })),
      samples: [{ ...emptySample }],
    },
  });

  const standardFields = useFieldArray({ control, name: "standards" });
  const sampleFields = useFieldArray({ control, name: "samples" });

  // Excel 等からコピーした標準液（濃度・測定値）を、フォーカス行から下へ上書きで流し込む
  const handleStandardPaste =
    (startIndex: number, column: "x" | "y") =>
    (e: ClipboardEvent<HTMLInputElement>) => {
      const table = parseClipboardTable(e.clipboardData.getData("text/plain"));
      if (!table) return; // 単一セルは通常の貼り付け
      e.preventDefault();
      writePastedRows(
        toNumberPairRows(table, column),
        startIndex,
        getValues("standards").length,
        (index, row) => {
          if (row.x !== undefined)
            setValue(`standards.${index}.x`, row.x, { shouldDirty: true });
          if (row.y !== undefined)
            setValue(`standards.${index}.y`, row.y, { shouldDirty: true });
        },
        (rows) =>
          standardFields.append(rows.map((row) => ({ x: row.x ?? "", y: row.y ?? "" }))),
      );
    };

  // 試料（試料名・測定値）も同様に流し込む
  const handleSamplePaste =
    (startIndex: number, column: "name" | "y") =>
    (e: ClipboardEvent<HTMLInputElement>) => {
      const table = parseClipboardTable(e.clipboardData.getData("text/plain"));
      if (!table) return;
      e.preventDefault();
      writePastedRows(
        toTitleValueRows(table, column === "name" ? "title" : "value"),
        startIndex,
        getValues("samples").length,
        (index, row) => {
          if (row.title !== undefined)
            setValue(`samples.${index}.name`, row.title, { shouldDirty: true });
          if (row.value !== undefined)
            setValue(`samples.${index}.y`, row.value, { shouldDirty: true });
        },
        (rows) =>
          sampleFields.append(
            rows.map((row) => ({ name: row.title ?? "", y: row.value ?? "" })),
          ),
      );
    };

  // 軸ラベル・原点通過の設定は残し、標準液・試料の値と計算結果・エラー表示を消す（行数はそのまま）
  const resetValues = () => {
    const current = getValues();
    reset({
      ...current,
      standards: current.standards.map(() => ({ ...emptyStandard })),
      samples: current.samples.map(() => ({ ...emptySample })),
    });
    setCalcState({ result: null, calcError: null });
  };

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const standards: Point[] = data.standards.map((s) => ({
      x: parseFloat(s.x),
      y: parseFloat(s.y),
    }));

    const fitResult = linearRegression(standards, data.throughOrigin);
    if (!fitResult.ok) {
      setCalcState({ result: null, calcError: fitResult.error });
      return;
    }
    const { fit } = fitResult;

    const xs = standards.map((s) => s.x);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);

    const samples: SampleResult[] = data.samples.map((s, i) => {
      const y = parseFloat(s.y);
      const x = inverseEstimate(fit, y);
      return {
        name: s.name.trim() || `試料${i + 1}`,
        y,
        x,
        outOfRange: x < xMin || x > xMax,
      };
    });

    setCalcState({
      result: {
        fit,
        standards,
        samples,
        lod: limitOfDetection(fit),
        loq: limitOfQuantitation(fit),
        xLabel: data.xLabel.trim() || "濃度",
        yLabel: data.yLabel.trim() || "応答",
      },
      calcError: null,
    });
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    standardFields: standardFields.fields,
    appendStandard: () => standardFields.append({ ...emptyStandard }),
    removeStandard: standardFields.remove,
    sampleFields: sampleFields.fields,
    appendSample: () => sampleFields.append({ ...emptySample }),
    removeSample: sampleFields.remove,
    handleStandardPaste,
    handleSamplePaste,
    resetValues,
    result: calcState.result,
    calcError: calcState.calcError,
  };
};

export type { CalibrationResult, SampleResult };
