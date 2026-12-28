import {
  atomicWeightValue,
  type Element,
  ELEMENTS,
  isMassNumber,
} from "@/components/periodic-table/elements";

export type ElementCount = { element: Element; count: number };

export type ParseResult =
  | { ok: true; counts: ElementCount[] }
  | { ok: false; error: string };

export type MolarMassRow = ElementCount & {
  /** 原子量 × 個数 (g/mol) */
  mass: number;
  /** 全体に占める質量の割合 (%) */
  percent: number;
};

export type MolarMass = {
  total: number;
  rows: MolarMassRow[];
  /** 原子量の代わりに質量数で計算した元素 */
  massNumberElements: Element[];
};

const ELEMENT_BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.symbol, e]));

const CLOSING: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
const HYDRATE_SEPARATOR = /[·⋅・•∙*]/;
const MAX_COUNT = 99999;

/** 途中で見つかった入力ミスを、画面に出す文言ごと呼び出し元へ返すための例外 */
class FormulaError extends Error {}

type Counts = Map<Element, number>;

const addCounts = (target: Counts, source: Counts, multiplier: number) => {
  for (const [element, count] of source) {
    target.set(element, (target.get(element) ?? 0) + count * multiplier);
  }
};

/** 全角文字・下付き数字（H₂O）を半角にそろえ、空白を除く */
const normalize = (formula: string): string =>
  formula.normalize("NFKC").replace(/\s/g, "");

const toCount = (digits: string): number => {
  const count = Number(digits);
  if (count === 0) throw new FormulaError("個数に 0 は使えません");
  if (count > MAX_COUNT) {
    throw new FormulaError(`個数は ${MAX_COUNT} 以下で入力してください`);
  }
  return count;
};

const unexpectedCharacter = (char: string): FormulaError => {
  if (/[a-z]/.test(char)) {
    return new FormulaError(
      `「${char}」を読み取れません。元素記号は1文字目を大文字、2文字目を小文字で入力してください`,
    );
  }
  if (char === ".") {
    return new FormulaError(
      "「.」は個数や区切りに使えません。水和物は「・」か「*」で区切ってください（例: CuSO4・5H2O）",
    );
  }
  if (/[+\-−^]/.test(char)) {
    return new FormulaError("イオンの電荷は付けずに入力してください");
  }
  return new FormulaError(`「${char}」は化学式に使えない文字です`);
};

/** 水和物の区切りを含まない1つの式（例: Ca(OH)2）の元素を数える */
const parseUnit = (text: string): Counts => {
  let pos = 0;

  const readCount = (): number => {
    const digits = /^[0-9]+/.exec(text.slice(pos))?.[0];
    if (!digits) return 1;
    pos += digits.length;
    return toCount(digits);
  };

  const readGroup = (closing: string | null): Counts => {
    const counts: Counts = new Map();
    while (pos < text.length) {
      const char = text[pos];

      if (char in CLOSING) {
        pos++;
        const inner = readGroup(CLOSING[char]);
        addCounts(counts, inner, readCount());
        continue;
      }

      if (/[)\]}]/.test(char)) {
        if (char !== closing) {
          throw new FormulaError(`「${char}」に対応する開き括弧がありません`);
        }
        if (counts.size === 0) throw new FormulaError("括弧の中が空です");
        pos++;
        return counts;
      }

      const symbol = /^[A-Z][a-z]?/.exec(text.slice(pos))?.[0];
      if (!symbol) {
        if (/[0-9]/.test(char)) {
          throw new FormulaError(
            "数字は元素記号か括弧の後ろに入力してください（式全体の係数は不要です）",
          );
        }
        throw unexpectedCharacter(char);
      }
      const element = ELEMENT_BY_SYMBOL.get(symbol);
      if (!element) {
        throw new FormulaError(`「${symbol}」という元素記号はありません`);
      }
      pos += symbol.length;
      addCounts(counts, new Map([[element, 1]]), readCount());
    }

    if (closing) throw new FormulaError(`閉じ括弧「${closing}」がありません`);
    return counts;
  };

  return readGroup(null);
};

/** 化学式を読み取り、元素ごとの個数を式に出てくる順で返す */
export const parseFormula = (formula: string): ParseResult => {
  const total: Counts = new Map();
  try {
    normalize(formula)
      .split(HYDRATE_SEPARATOR)
      .forEach((part, i) => {
        // 係数（5H2O の 5）は区切りの後ろだけ。半水和物の 0.5 も受け付ける
        const digits =
          i === 0 ? undefined : /^[0-9]+(\.[0-9]+)?/.exec(part)?.[0];
        const unit = part.slice(digits?.length ?? 0);
        if (unit === "") {
          throw new FormulaError(
            i === 0
              ? "化学式を入力してください"
              : "区切りの後ろに化学式を入力してください（例: 5H2O）",
          );
        }
        addCounts(total, parseUnit(unit), digits ? toCount(digits) : 1);
      });
  } catch (e) {
    if (e instanceof FormulaError) return { ok: false, error: e.message };
    throw e;
  }
  return {
    ok: true,
    counts: [...total].map(([element, count]) => ({ element, count })),
  };
};

export const calcMolarMass = (counts: ElementCount[]): MolarMass => {
  const masses = counts.map(
    ({ element, count }) => Number(atomicWeightValue(element)) * count,
  );
  const total = masses.reduce((sum, mass) => sum + mass, 0);
  return {
    total,
    rows: counts.map((c, i) => ({
      ...c,
      mass: masses[i],
      percent: (masses[i] / total) * 100,
    })),
    massNumberElements: counts
      .map((c) => c.element)
      .filter((element) => isMassNumber(element)),
  };
};
