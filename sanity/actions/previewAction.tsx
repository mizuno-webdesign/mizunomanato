import type { DocumentActionComponent, DocumentActionProps } from "sanity";

const SITE_URL = "https://mizunomanato.com";

// 記事編集画面に「プレビューを開く」ボタンを追加する。
// 下書き（publishedAt未設定）のままでも、実際のサイト表示を新しいタブで確認できる。
// プレビュー用シークレットはブラウザに渡さず、サーバー側（/api/studio-preview）でのみ扱う。
// そのエンドポイントは、Studio（/studio配下）からの遷移だけをRefererで確認してから
// シークレットを付与し、/api/draftへ内部的に引き継ぐ。
export const previewAction: DocumentActionComponent = (props: DocumentActionProps) => {
  const { type, published, draft } = props;
  if (type !== "article") return null;

  const slug = (draft as { slug?: { current?: string } } | null)?.slug?.current
    ?? (published as { slug?: { current?: string } } | null)?.slug?.current;

  if (!slug) return null;

  return {
    label: "プレビューを開く",
    onHandle: () => {
      const url = `${SITE_URL}/api/studio-preview?slug=${encodeURIComponent(slug)}`;
      // サーバー側でReferer（/studio配下からの遷移か）を見て許可するため、
      // noreferrer/noopenerは付けない（付けるとRefererが送られず403になる）
      window.open(url, "_blank");
      props.onComplete();
    },
  };
};
