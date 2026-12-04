type SpreadsheetPasteNoteProps = {
  /** コピーしてほしい列の説明。ページの入力列に合わせて差し替える。 */
  columnsLabel?: string;
  /** 値として読み取れる形式の説明。ページの読み取りルールに合わせて差し替える。 */
  valueRule?: string;
};

/**
 * Excel・Google スプレッドシートからの貼り付け方を説明するボックス。
 * 貼り付けの仕様は src/utils/clipboardTable.ts に合わせている。
 */
export const SpreadsheetPasteNote = ({
  columnsLabel = "「項目・値」の2列（または値だけの1列）",
  valueRule = "値は半角の数字のみ読み取ります（桁区切りの「,」は可）。「10 g」「25%」や全角数字などの行は読み飛ばされます。",
}: SpreadsheetPasteNoteProps) => {
  return (
    <div className="max-w-md mb-4 rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-700">
      <p className="font-semibold">Excel・Googleスプレッドシートから貼り付けできます</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        <li>{columnsLabel}を選んでコピーし、入力欄に貼り付けてください。</li>
        <li>貼り付けた行から下へ上書きし、行が足りなければ自動で追加します。</li>
        <li>{valueRule}</li>
      </ul>
    </div>
  );
};
