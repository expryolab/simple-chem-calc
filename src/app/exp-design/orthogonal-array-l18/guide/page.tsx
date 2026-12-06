import Link from "next/link";

const BackLink = () => (
  <div>
    <Link
      href="/exp-design/orthogonal-array-l18"
      className="text-indigo-600 underline hover:text-indigo-800 text-sm"
    >
      ← L18表の割り当てに戻る
    </Link>
  </div>
);

const Page = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <BackLink />

      <h1 className="text-2xl font-bold">L18表の使い方</h1>
      <p className="text-sm text-gray-600">
        このページでは、L18直交表ツールの使い方を順番に説明します。
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">L18直交表とは</h2>
        <p className="text-sm text-gray-700">
          L18直交表（L18(2¹×3⁷)）は、2水準の因子を1つと3水準の因子を最大7つ、合わせて最大8因子を18回の実験（ラン）で評価できる実験計画法の表です。
          総当たりなら 2×3⁷ = 4,374 通りの組み合わせを、18回の実験で調べられます。
        </p>
        <p className="text-sm text-gray-700">
          L9表（3水準・最大4因子）では足りないときや、「あり／なし」のような2水準の因子を1つ混ぜたいときに向いています。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">1. 因子を定義する</h2>
        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
          <li>
            「2水準の因子（C1）」：2水準で調べたい因子（例：撹拌あり／なし、触媒の種類2つ）を1つだけ割り当てられます。使わない場合は「使う」のチェックを外してください。
          </li>
          <li>
            「3水準の因子（C2〜C8）」：「因子を追加」ボタンで最大7つまで増やせます。登録した順番が、そのまま列 C2, C3, ... に割り当てられます。
          </li>
          <li>因子名と、各水準のラベル（例：60℃・70℃・80℃）を入力します。</li>
          <li>不要な因子は「削除」で取り除けます。</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">2. 実験計画（L18）を確認する</h2>
        <p className="text-sm text-gray-700">
          因子を登録すると、18回分の実験条件（各因子をどの水準で組み合わせて実験するか）が自動的に表示されます。
          この表の通りに18回の実験を行ってください。実験の順番は、時間による影響を避けるためにランダムにするのがおすすめです。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">3. 実験結果を入力する</h2>
        <p className="text-sm text-gray-700">
          「実験結果の入力」セクションに、Run 1〜18それぞれで得られた結果（応答値）を数値で入力します。
          18個すべて入力すると、分散分析（ANOVA）が自動的に計算されます。
        </p>
        <p className="text-sm text-gray-700">
          結果を Excel・Googleスプレッドシートにまとめている場合は、結果の列（縦に18セル）をコピーして Run 1 の欄に貼り付けると、まとめて入力できます。
          途中の Run の欄に貼り付けると、その Run から下へ入ります。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">4. 分散分析表（ANOVA）を見る</h2>
        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
          <li>
            平方和（SS）・自由度（df）・平均平方（MS）：統計的なばらつきの大きさを表す値です。自由度は、2水準の因子が1、3水準の因子が2、全体が17です。
          </li>
          <li>
            寄与率：全体のばらつきのうち、その因子がどれくらいの割合を占めるかを示します。数値が大きいほど結果への影響が大きい因子です。
          </li>
          <li>
            誤差：割り当てなかった列の効果や、実験のばらつきが入ります。8列すべてを使っても誤差の自由度が2残るので、L18では常に誤差を評価できます。
          </li>
        </ul>
        <p className="text-sm text-gray-700">
          さらに下の「各因子の水準別平均」では、因子ごとに各水準の平均値を確認できます。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">5. グラフで確認する</h2>
        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
          <li>
            要因効果図：因子ごとに各水準の平均値を線で結んだ図です。縦軸は全因子で共通なので、上下の幅が大きい因子ほど結果への影響が大きいと読み取れます。破線は全体平均です。
          </li>
          <li>
            3水準の因子は、真ん中の水準で最大・最小になる「山型」「谷型」の効果も読み取れます。
          </li>
          <li>
            寄与率：各因子と誤差の寄与率を大きい順に並べた棒グラフです。誤差の棒が大きい場合は、取り上げていない要因やばらつきの影響が大きいことを示します。
          </li>
        </ul>
        <p className="text-sm text-gray-700">
          グラフの点や棒にカーソルを合わせると、正確な数値が表示されます。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">注意点</h2>
        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
          <li>このツールは主効果のみを扱い、因子同士の交互作用は考慮していません。</li>
          <li>
            L18では交互作用が各列に少しずつ分散して混ざります。交互作用が大きいと予想される場合は、結果の解釈に注意してください（C1とC2の交互作用だけは、他の列と混ざらずに誤差に入ります）。
          </li>
          <li>3水準の因子の並び順を変えると、割り当てられる列も変わるため、実験計画表も変わります。</li>
        </ul>
      </section>

      <BackLink />
    </div>
  );
};

export default Page;
