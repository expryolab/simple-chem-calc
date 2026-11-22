export type DilutionResult = {
  /** 必要な原液量 V1 */
  stockVolume: number;
  /** 必要な希釈液量 V2 − V1 */
  diluentVolume: number;
};

export type DilutionCalc =
  | { ok: true; result: DilutionResult }
  | { ok: false; error: string };

/** C1V1 = C2V2 から、希望の濃度・量にするための原液量と希釈液量を求める */
export const calcDilution = (
  desiredVolume: number,
  desiredConcentration: number,
  stockConcentration: number,
): DilutionCalc => {
  if (
    !Number.isFinite(desiredVolume) ||
    !Number.isFinite(desiredConcentration) ||
    !Number.isFinite(stockConcentration)
  ) {
    return { ok: false, error: "数値を入力してください。" };
  }

  if (stockConcentration === 0) {
    return { ok: false, error: "原液の濃度が0のため計算できません。" };
  }

  if (stockConcentration < desiredConcentration) {
    return {
      ok: false,
      error: "原液の濃度が希釈後より低いため計算できません。",
    };
  }

  const stockVolume = (desiredConcentration * desiredVolume) / stockConcentration;
  return {
    ok: true,
    result: { stockVolume, diluentVolume: desiredVolume - stockVolume },
  };
};
