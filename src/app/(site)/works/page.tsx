import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import WorkMorph from "@/components/WorkMorph";
import FlipHeading from "@/components/FlipHeading";
import { formatYearMonth } from "@/lib/date";
import { getWorks, urlFor } from "@/lib/sanity";
import { pageTitle } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

// Sanity の事例を常に最新で表示する（記事一覧と同じ理由）。
export const dynamic = "force-dynamic";

type Work = {
  _id: string;
  title: string;
  slug?: { current?: string };
  category?: string;
  date?: string;
  thumbnail?: { asset: { _ref: string }; alt?: string };
};

const DESCRIPTION =
  "Shopify を中心としたECサイトの構築・リニューアル事例の一覧です。テーマ移行を伴うデザインの刷新、他カートからの移管、多言語対応、BtoB と BtoC を共存させた設計など、課題と取り組み、担当領域を紹介します。";

export const metadata: Metadata = pageMetadata({
  path: "/works",
  title: pageTitle("Shopify の構築・リニューアル事例一覧"),
  description: DESCRIPTION,
});

export default async function WorksPage() {
  let works: Work[] = [];
  try {
    works = await getWorks();
  } catch {
    works = [];
  }
  works = works.filter((w) => w.slug?.current);

  return (
    <section
      aria-labelledby="works-title"
      className="glass rounded-card p-3 shadow-card md:p-6"
    >
      <FlipHeading as="h1" id="works-title" en="Works" ja="事例" className="px-3 pt-3 pb-4" />
      {works.length === 0 ? (
        <p className="type-body px-3 pb-3 text-ink-sub">事例は準備中です。</p>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {works.map((w, i) => (
            <li key={w._id}>
              <Link
                href={`/works/${w.slug!.current}`}
                className="group flex h-full flex-col gap-3 rounded-2xl p-3 transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent motion-reduce:transition-none"
              >
                <WorkMorph id={w.slug!.current!} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-sunken">
                  {w.thumbnail?.asset && (
                    <Image
                      src={urlFor(w.thumbnail).width(1200).auto("format").url()}
                      alt={w.thumbnail.alt ?? ""}
                      fill
                      // 1行目（3件まで）は最初の画面に出るので後回しにしない。先頭は優先して取得する
                      loading={i < 3 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      sizes="(min-width: 1024px) 32vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover object-top transition-[scale] duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  )}
                </WorkMorph>
                <span className="flex flex-col gap-1">
                  <h2 className="type-heading text-ink">{w.title}</h2>
                  <span className="type-caption text-ink-sub">
                    {[w.category, formatYearMonth(w.date)].filter(Boolean).join(" ・ ")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
