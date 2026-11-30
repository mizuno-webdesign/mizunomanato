import type { DocumentActionComponent, DocumentActionProps } from "sanity";

const SITE_URL = "https://mizunomanato.com";
const PREVIEW_SECRET = process.env.SANITY_STUDIO_PREVIEW_SECRET;

// 記事編集画面に「プレビューを開く」ボタンを追加する。
// 下書き（publishedAt未設定）のままでも、実際のサイト表示を新しいタブで確認できる。
export const previewAction: DocumentActionComponent = (props: DocumentActionProps) => {
  const { type, published, draft } = props;
  if (type !== "article") return null;

  const slug = (draft as { slug?: { current?: string } } | null)?.slug?.current
    ?? (published as { slug?: { current?: string } } | null)?.slug?.current;

  if (!slug || !PREVIEW_SECRET) return null;

  return {
    label: "プレビューを開く",
    onHandle: () => {
      const url = `${SITE_URL}/api/draft?secret=${PREVIEW_SECRET}&slug=${encodeURIComponent(slug)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      props.onComplete();
    },
  };
};
