type Category =
  | "alkali-metal"
  | "alkaline-earth-metal"
  | "transition-metal"
  | "post-transition-metal"
  | "metalloid"
  | "nonmetal"
  | "halogen"
  | "noble-gas"
  | "lanthanoid"
  | "actinoid";

type Element = {
  number: number;
  symbol: string;
  nameJa: string;
  /**
   * 原子量（IUPAC の標準原子量を有効数字5桁程度に丸めた値）。
   * 安定同位体がない元素は最も長寿命な同位体の質量数を [ ] 付きで表す。
   */
  atomicWeight: string;
  category: Category;
  /** 族（1〜18）。ランタノイド・アクチノイドは 3 */
  group: number;
  period: number;
  /** 表示用の行（1〜7 が周期、9 がランタノイド、10 がアクチノイド） */
  row: number;
  /** 表示用の列（1〜18） */
  column: number;
};

/** 原子番号順の [元素記号, 日本語名, 原子量] */
const RAW: readonly (readonly [string, string, string])[] = [
  ["H", "水素", "1.008"],
  ["He", "ヘリウム", "4.0026"],
  ["Li", "リチウム", "6.94"],
  ["Be", "ベリリウム", "9.0122"],
  ["B", "ホウ素", "10.81"],
  ["C", "炭素", "12.011"],
  ["N", "窒素", "14.007"],
  ["O", "酸素", "15.999"],
  ["F", "フッ素", "18.998"],
  ["Ne", "ネオン", "20.180"],
  ["Na", "ナトリウム", "22.990"],
  ["Mg", "マグネシウム", "24.305"],
  ["Al", "アルミニウム", "26.982"],
  ["Si", "ケイ素", "28.085"],
  ["P", "リン", "30.974"],
  ["S", "硫黄", "32.06"],
  ["Cl", "塩素", "35.45"],
  ["Ar", "アルゴン", "39.95"],
  ["K", "カリウム", "39.098"],
  ["Ca", "カルシウム", "40.078"],
  ["Sc", "スカンジウム", "44.956"],
  ["Ti", "チタン", "47.867"],
  ["V", "バナジウム", "50.942"],
  ["Cr", "クロム", "51.996"],
  ["Mn", "マンガン", "54.938"],
  ["Fe", "鉄", "55.845"],
  ["Co", "コバルト", "58.933"],
  ["Ni", "ニッケル", "58.693"],
  ["Cu", "銅", "63.546"],
  ["Zn", "亜鉛", "65.38"],
  ["Ga", "ガリウム", "69.723"],
  ["Ge", "ゲルマニウム", "72.630"],
  ["As", "ヒ素", "74.922"],
  ["Se", "セレン", "78.971"],
  ["Br", "臭素", "79.904"],
  ["Kr", "クリプトン", "83.798"],
  ["Rb", "ルビジウム", "85.468"],
  ["Sr", "ストロンチウム", "87.62"],
  ["Y", "イットリウム", "88.906"],
  ["Zr", "ジルコニウム", "91.224"],
  ["Nb", "ニオブ", "92.906"],
  ["Mo", "モリブデン", "95.95"],
  ["Tc", "テクネチウム", "[97]"],
  ["Ru", "ルテニウム", "101.07"],
  ["Rh", "ロジウム", "102.91"],
  ["Pd", "パラジウム", "106.42"],
  ["Ag", "銀", "107.87"],
  ["Cd", "カドミウム", "112.41"],
  ["In", "インジウム", "114.82"],
  ["Sn", "スズ", "118.71"],
  ["Sb", "アンチモン", "121.76"],
  ["Te", "テルル", "127.60"],
  ["I", "ヨウ素", "126.90"],
  ["Xe", "キセノン", "131.29"],
  ["Cs", "セシウム", "132.91"],
  ["Ba", "バリウム", "137.33"],
  ["La", "ランタン", "138.91"],
  ["Ce", "セリウム", "140.12"],
  ["Pr", "プラセオジム", "140.91"],
  ["Nd", "ネオジム", "144.24"],
  ["Pm", "プロメチウム", "[145]"],
  ["Sm", "サマリウム", "150.36"],
  ["Eu", "ユウロピウム", "151.96"],
  ["Gd", "ガドリニウム", "157.25"],
  ["Tb", "テルビウム", "158.93"],
  ["Dy", "ジスプロシウム", "162.50"],
  ["Ho", "ホルミウム", "164.93"],
  ["Er", "エルビウム", "167.26"],
  ["Tm", "ツリウム", "168.93"],
  ["Yb", "イッテルビウム", "173.05"],
  ["Lu", "ルテチウム", "174.97"],
  ["Hf", "ハフニウム", "178.49"],
  ["Ta", "タンタル", "180.95"],
  ["W", "タングステン", "183.84"],
  ["Re", "レニウム", "186.21"],
  ["Os", "オスミウム", "190.23"],
  ["Ir", "イリジウム", "192.22"],
  ["Pt", "白金", "195.08"],
  ["Au", "金", "196.97"],
  ["Hg", "水銀", "200.59"],
  ["Tl", "タリウム", "204.38"],
  ["Pb", "鉛", "207.2"],
  ["Bi", "ビスマス", "208.98"],
  ["Po", "ポロニウム", "[209]"],
  ["At", "アスタチン", "[210]"],
  ["Rn", "ラドン", "[222]"],
  ["Fr", "フランシウム", "[223]"],
  ["Ra", "ラジウム", "[226]"],
  ["Ac", "アクチニウム", "[227]"],
  ["Th", "トリウム", "232.04"],
  ["Pa", "プロトアクチニウム", "231.04"],
  ["U", "ウラン", "238.03"],
  ["Np", "ネプツニウム", "[237]"],
  ["Pu", "プルトニウム", "[244]"],
  ["Am", "アメリシウム", "[243]"],
  ["Cm", "キュリウム", "[247]"],
  ["Bk", "バークリウム", "[247]"],
  ["Cf", "カリホルニウム", "[251]"],
  ["Es", "アインスタイニウム", "[252]"],
  ["Fm", "フェルミウム", "[257]"],
  ["Md", "メンデレビウム", "[258]"],
  ["No", "ノーベリウム", "[259]"],
  ["Lr", "ローレンシウム", "[262]"],
  ["Rf", "ラザホージウム", "[267]"],
  ["Db", "ドブニウム", "[268]"],
  ["Sg", "シーボーギウム", "[271]"],
  ["Bh", "ボーリウム", "[272]"],
  ["Hs", "ハッシウム", "[277]"],
  ["Mt", "マイトネリウム", "[276]"],
  ["Ds", "ダームスタチウム", "[281]"],
  ["Rg", "レントゲニウム", "[280]"],
  ["Cn", "コペルニシウム", "[285]"],
  ["Nh", "ニホニウム", "[284]"],
  ["Fl", "フレロビウム", "[289]"],
  ["Mc", "モスコビウム", "[288]"],
  ["Lv", "リバモリウム", "[293]"],
  ["Ts", "テネシン", "[294]"],
  ["Og", "オガネソン", "[294]"],
];

/** 各周期の最初の原子番号 */
const PERIOD_STARTS = [1, 3, 11, 19, 37, 55, 87] as const;

type Position = Pick<Element, "group" | "period" | "row" | "column">;

/** 原子番号から族・周期と表示位置を求める */
const positionOf = (z: number): Position => {
  let period = 1;
  for (let p = PERIOD_STARTS.length; p >= 1; p--) {
    if (z >= PERIOD_STARTS[p - 1]) {
      period = p;
      break;
    }
  }
  const offset = z - PERIOD_STARTS[period - 1];
  const main = (group: number): Position => ({
    group,
    period,
    row: period,
    column: group,
  });

  if (period === 1) return main(z === 1 ? 1 : 18);
  if (period <= 3) return main(offset < 2 ? offset + 1 : offset + 11);
  if (period <= 5) return main(offset + 1);

  // 第6・7周期: offset 2〜16 がランタノイド・アクチノイド（f ブロック）
  if (offset < 2) return main(offset + 1);
  if (offset <= 16) {
    return { group: 3, period, row: period + 3, column: offset + 1 };
  }
  return main(offset - 13);
};

const NOBLE_GASES = new Set([2, 10, 18, 36, 54, 86, 118]);
const HALOGENS = new Set([9, 17, 35, 53, 85, 117]);
const METALLOIDS = new Set([5, 14, 32, 33, 51, 52]);
const NONMETALS = new Set([1, 6, 7, 8, 15, 16, 34]);

const categoryOf = (z: number, { group, row }: Position): Category => {
  if (row === 9) return "lanthanoid";
  if (row === 10) return "actinoid";
  if (NOBLE_GASES.has(z)) return "noble-gas";
  if (HALOGENS.has(z)) return "halogen";
  if (NONMETALS.has(z)) return "nonmetal";
  if (METALLOIDS.has(z)) return "metalloid";
  if (group === 1) return "alkali-metal";
  if (group === 2) return "alkaline-earth-metal";
  if (group <= 12) return "transition-metal";
  return "post-transition-metal";
};

const ELEMENTS: readonly Element[] = RAW.map(([symbol, nameJa, atomicWeight], i) => {
  const number = i + 1;
  const position = positionOf(number);
  return {
    number,
    symbol,
    nameJa,
    atomicWeight,
    category: categoryOf(number, position),
    ...position,
  };
});

const CATEGORY_LABELS: Record<Category, string> = {
  "alkali-metal": "アルカリ金属",
  "alkaline-earth-metal": "アルカリ土類金属",
  "transition-metal": "遷移元素",
  "post-transition-metal": "典型金属",
  metalloid: "半金属",
  nonmetal: "非金属",
  halogen: "ハロゲン",
  "noble-gas": "貴ガス",
  lanthanoid: "ランタノイド",
  actinoid: "アクチノイド",
};

/** 安定同位体がなく、原子量の代わりに質量数を表示している元素か */
const isMassNumber = (element: Element): boolean =>
  element.atomicWeight.startsWith("[");

/** コピー用に [ ] を外した数値文字列 */
const atomicWeightValue = (element: Element): string =>
  element.atomicWeight.replace(/[[\]]/g, "");

export { ELEMENTS, CATEGORY_LABELS, isMassNumber, atomicWeightValue };
export type { Element, Category };
