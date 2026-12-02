"use client";

import { useRef } from "react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";

// 回答部分の本文用。calloutBodyComponents（ArticleBody.tsx）と同じ簡易版の装飾
const answerComponents: PortableTextComponents = {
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

const TOGGLE_MS = 200;

type FaqItem = {
  question: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answer: any[];
};

// TocDisclosure（TableOfContents.tsx）と同じ開閉パターン：details + Web Animations API で高さ・不透明度をアニメーション
function FaqAccordionItem({ item }: { item: FaqItem }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const running = useRef<Animation | null>(null);
  const closing = useRef(false);

  const onToggleClick = (e: React.MouseEvent) => {
    const details = detailsRef.current;
    const body = bodyRef.current;
    if (!details || !body || !body.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const opening = !details.open || closing.current;
    const from = details.open ? body.getBoundingClientRect().height : 0;
    const fromOpacity = details.open ? Number(getComputedStyle(body).opacity) : 0;
    running.current?.cancel();
    details.open = true;
    closing.current = !opening;
    details.dataset.closing = String(!opening);
    const to = opening ? body.scrollHeight : 0;
    body.style.overflow = "hidden";
    const animation = body.animate(
      [
        { height: `${from}px`, opacity: fromOpacity },
        { height: `${to}px`, opacity: opening ? 1 : 0 },
      ],
      { duration: TOGGLE_MS, easing: "ease-out", fill: "forwards" },
    );
    running.current = animation;
    animation.onfinish = () => {
      if (!opening) details.open = false;
      closing.current = false;
      details.dataset.closing = "false";
      body.style.overflow = "";
      animation.cancel();
      running.current = null;
    };
  };

  return (
    <details ref={detailsRef} className="group border-b border-line last:border-b-0">
      <summary
        onClick={onToggleClick}
        className="flex cursor-pointer list-none items-center justify-between gap-3 py-[18px] text-[15px] leading-[1.7] font-semibold text-heading focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent [&::-webkit-details-marker]:hidden"
      >
        {item.question}
        <span
          aria-hidden
          className="mr-1 size-2 shrink-0 -translate-y-0.5 rotate-45 border-r-2 border-b-2 border-ink-sub transition-[rotate,translate] duration-200 ease-out group-open:translate-y-0.5 group-open:rotate-[225deg] group-data-[closing=true]:-translate-y-0.5 group-data-[closing=true]:rotate-45 motion-reduce:transition-none"
        />
      </summary>
      <div ref={bodyRef}>
        <div className="pb-5 text-[15px] leading-[2] text-ink">
          <PortableText value={item.answer} components={answerComponents} />
        </div>
      </div>
    </details>
  );
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="my-8 border-t border-line">
      {items.map((item, i) => (
        <FaqAccordionItem key={i} item={item} />
      ))}
    </div>
  );
}
