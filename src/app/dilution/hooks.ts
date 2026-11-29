import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { calcDilution } from "./calc";

type FormValues = z.infer<typeof schema>;

type CalcState = {
  requiredStockVolume: number | null;
  requiredDiluentVolume: number | null;
  calcError: string | null;
};

const initialCalcState: CalcState = {
  requiredStockVolume: null,
  requiredDiluentVolume: null,
  calcError: null,
};

const numericString = z
  .string()
  .min(1, "入力は必須です")
  .regex(/^[0-9]+(\.[0-9]+)?$/, "半角数字のみです");

const schema = z.object({
  desiredVolume: numericString,
  desiredConcentration: numericString,
  stockConcentration: numericString,
});

export const useDilutionForm = () => {
  const [calcState, setCalcState] = useState<CalcState>(initialCalcState);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      desiredVolume: "",
      desiredConcentration: "",
      stockConcentration: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const calc = calcDilution(
      parseFloat(data.desiredVolume),
      parseFloat(data.desiredConcentration),
      parseFloat(data.stockConcentration),
    );

    if (!calc.ok) {
      setCalcState({ ...initialCalcState, calcError: calc.error });
      return;
    }

    setCalcState({
      requiredStockVolume: calc.result.stockVolume,
      requiredDiluentVolume: calc.result.diluentVolume,
      calcError: null,
    });
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    requiredStockVolume: calcState.requiredStockVolume,
    requiredDiluentVolume: calcState.requiredDiluentVolume,
    calcError: calcState.calcError,
  };
};
