import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { calcMolarity } from "./calc";

type FormValues = z.infer<typeof schema>;

type CalcState = {
  molarConcentration: number | null;
  calcError: string | null;
};

const initialCalcState: CalcState = {
  molarConcentration: null,
  calcError: null,
};

const numericString = z
  .string()
  .min(1, "入力は必須です")
  .regex(/^[0-9]+(\.[0-9]+)?$/, "半角数字のみです");

const schema = z.object({
  mass: numericString,
  molecularWeight: numericString,
  volume: numericString,
});

export const useMolarityForm = () => {
  const [calcState, setCalcState] = useState<CalcState>(initialCalcState);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mass: "",
      molecularWeight: "",
      volume: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const calc = calcMolarity(
      parseFloat(data.mass),
      parseFloat(data.molecularWeight),
      parseFloat(data.volume),
    );

    if (!calc.ok) {
      setCalcState({ ...initialCalcState, calcError: calc.error });
      return;
    }

    setCalcState({
      molarConcentration: calc.molarConcentration,
      calcError: null,
    });
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    molarConcentration: calcState.molarConcentration,
    calcError: calcState.calcError,
  };
};
