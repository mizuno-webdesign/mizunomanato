import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/lib/sanity";
import { headingId } from "@/lib/toc";
import FaqAccordion from "@/components/FaqAccordion";
import CompareCardIcon from "@/components/CompareCardIcon";

// コールアウト（注釈ボックス）内の本文用。本文側より装飾を絞った簡易版
const calloutBodyComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="mb-3 list-disc pl-5 last:mb-0">{children}</ul>,
  },
  listItem: {
    bullet: ({ children }) => <li className="mb-1 last:mb-0">{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
    code: ({ children }) => (
      <code className="rounded-sm bg-sunken px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>
    ),
  },
};

const CALLOUT_LABEL: Record<string, string> = {
  note: "補足",
  tip: "ポイント",
  summary: "まとめ",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Callout({ value }: { value: any }) {
  const label = CALLOUT_LABEL[value.kind] ?? CALLOUT_LABEL.note;
  return (
    <aside className="my-8 rounded-inner bg-sunken px-5 pt-5 pb-4 text-[15px] leading-[2] text-ink">
      <p className="type-caption mb-2 font-semibold text-accent">
        {label}
        {value.title ? `：${value.title}` : ""}
      </p>
      {value.body && <PortableText value={value.body} components={calloutBodyComponents} />}
    </aside>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ArticleTable({ value }: { value: any }) {
  const rows: { cells?: string[] }[] = value?.rows ?? [];
  if (rows.length === 0) return null;
  const [headerRow, ...bodyRows] = value.hasHeaderRow ? rows : [null, ...rows];

  return (
    <div className="my-8 overflow-x-auto rounded-inner border border-line">
      <table className="w-full border-collapse text-[14px] leading-[1.7] text-ink">
        {headerRow && (
          <thead>
            <tr className="bg-sunken">
              {(headerRow.cells ?? []).map((cell, i) => (
                <th key={i} className="border-b border-line px-4 py-2 text-left font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {bodyRows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-b-0">
              {(row?.cells ?? []).map((cell, j) => (
                <td key={j} className="px-4 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 記事本文（社長承認 2026-11-25）：TOP と同じ書体と文字サイズの段階（20／17／15）を使い、行間は広めにする。
// 見出しの scroll-mt は、目次から移動したときに上部の固定ナビへ隠れないための余白。
// 余白は「上を広く、下を狭く」。先頭の要素だけは上の余白を消す（呼び出し側の [&>*:first-child]:mt-0）。
const TEXT = "text-[15px] leading-[2] text-ink";

const components: PortableTextComponents = {
  block: {
    h2: ({ value, children }) => (
      <h2
        id={headingId(value)}
        className="mt-14 mb-4 scroll-mt-24 text-[20px] leading-[1.5] font-semibold text-heading"
      >
        {children}
      </h2>
    ),
    h3: ({ value, children }) => (
      <h3 id={headingId(value)} className="mt-10 mb-3 scroll-mt-24 type-heading text-heading">
        {children}
      </h3>
    ),
    normal: ({ children }) => <p className={`mb-6 ${TEXT}`}>{children}</p>,
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-2 border-line pl-5 text-[15px] leading-[2] text-body-2">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className={`mb-6 list-disc pl-6 ${TEXT}`}>{children}</ul>,
    number: ({ children }) => <ol className={`mb-6 list-decimal pl-6 ${TEXT}`}>{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li className="mb-2">{children}</li>,
    number: ({ children }) => <li className="mb-2">{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code className="rounded-sm bg-sunken px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
        {children}
      </code>
    ),
    link: ({ value, children }) => (
      <a
        href={value?.href}
        target={value?.href?.startsWith("http") ? "_blank" : undefined}
        rel={value?.href?.startsWith("http") ? "noopener noreferrer" : undefined}
        className="rounded-sm break-words text-accent underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      const imgUrl = urlFor(value).width(1440).auto("format").url();
      return (
        <figure className="my-8">
          {/* 画像の縦横比がデータから分からないため、next/image ではなく img を使う */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgUrl}
            alt={value.alt ?? ""}
            loading="lazy"
            className="block h-auto w-full rounded-inner shadow-card ring-1 ring-black/5"
          />
          {value.caption && (
            <figcaption className="mt-2 text-center type-caption text-ink-sub">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    callout: ({ value }) => <Callout value={value} />,
    table: ({ value }) => <ArticleTable value={value} />,
    faq: ({ value }) => <FaqAccordion items={value?.items ?? []} />,
    compareCards: ({ value }) => <CompareCards value={value} />,
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CompareCards({ value }: { value: any }) {
  const cards: { title: string; icon: string; points: string[] }[] = value?.cards ?? [];
  if (cards.length === 0) return null;

  return (
    <div className="my-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      {cards.map((card, i) => (
        <div key={i} className="rounded-card border border-line bg-hover px-5 py-[18px]">
          <div className="mb-3.5 flex items-center gap-2.5">
            <CompareCardIcon name={card.icon} />
            <p className="text-[17px] leading-[1.4] font-semibold text-heading">{card.title}</p>
          </div>
          <ul className="list-disc pl-5 text-[15px] leading-[1.7] text-ink">
            {card.points.map((point, j) => (
              <li key={j} className="mb-2 last:mb-0">
                {point}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function ArticleBody({
  body,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any[];
}) {
  return <PortableText value={body} components={components} />;
}
