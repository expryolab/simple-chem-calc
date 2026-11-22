export type MolarityCalc =
  | { ok: true; molarConcentration: number }
  | { ok: false; error: string };

/** 質量(g)・分子量(g/mol)・溶液量(mL) からモル濃度(mol/L)を求める */
export const calcMolarity = (
  mass: number,
  molecularWeight: number,
  volumeMl: number,
): MolarityCalc => {
  if (
    !Number.isFinite(mass) ||
    !Number.isFinite(molecularWeight) ||
    !Number.isFinite(volumeMl)
  ) {
    return { ok: false, error: "数値を入力してください。" };
  }

  if (molecularWeight === 0) {
    return { ok: false, error: "分子量が0のため計算できません。" };
  }

  if (volumeMl === 0) {
    return { ok: false, error: "溶液量が0のため計算できません。" };
  }

  return {
    ok: true,
    molarConcentration: mass / molecularWeight / (volumeMl / 1000),
  };
};
