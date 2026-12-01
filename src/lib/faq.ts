// Portable Text の body から「よくある質問」のQ&Aを抽出し、FAQPage構造化データ用に整形する。
// 質問は h3 見出しで "Q." から始まるブロック、回答はその直後に続く通常段落（次の見出しの手前まで）とする。

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PortableTextBlock = any;

function blockText(block: PortableTextBlock): string {
  if (!Array.isArray(block?.children)) return "";
  return block.children
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((child: any) => child?.text ?? "")
    .join("")
    .trim();
}

export type FaqItem = {
  question: string;
  answer: string;
};

export function extractFaq(body: PortableTextBlock[] | undefined): FaqItem[] {
  if (!Array.isArray(body)) return [];

  const faqs: FaqItem[] = [];
  for (let i = 0; i < body.length; i++) {
    const block = body[i];
    if (block?._type !== "block" || block.style !== "h3") continue;
    const text = blockText(block);
    if (!text.startsWith("Q.")) continue;

    const question = text.replace(/^Q\.\s*/, "").trim();
    const answerParts: string[] = [];
    for (let j = i + 1; j < body.length; j++) {
      const next = body[j];
      if (next?._type !== "block" || next.style !== "normal") break;
      const nextText = blockText(next);
      if (!nextText) break;
      answerParts.push(nextText);
    }
    if (question && answerParts.length > 0) {
      faqs.push({ question, answer: answerParts.join("\n") });
    }
  }
  return faqs;
}
