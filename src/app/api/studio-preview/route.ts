import { NextRequest, NextResponse } from "next/server";

// Sanity Studio（/studio）の記事編集画面にある「プレビューを開く」ボタン専用の入口。
// プレビュー用シークレット（SANITY_PREVIEW_SECRET）はここでしか使わず、ブラウザには渡さない。
// RefererがStudio（/studio配下）からの遷移であることだけを確認し、
// 確認できたら/api/draftへシークレット付きでリダイレクトする。
// 完全な認証ではないが、シークレットをブラウザに公開するより十分安全。
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get("slug");
  if (!slug) {
    return new Response("Missing slug", { status: 400 });
  }

  const referer = request.headers.get("referer") ?? "";
  let refererIsStudio = false;
  try {
    const refererUrl = new URL(referer);
    refererIsStudio =
      refererUrl.origin === request.nextUrl.origin && refererUrl.pathname.startsWith("/studio");
  } catch {
    refererIsStudio = false;
  }

  if (!refererIsStudio) {
    return new Response("プレビューはSanity Studioの記事編集画面からのみ開けます", { status: 403 });
  }

  const secret = process.env.SANITY_PREVIEW_SECRET;
  if (!secret) {
    return new Response("Preview secret is not configured", { status: 500 });
  }

  const url = new URL("/api/draft", request.nextUrl.origin);
  url.searchParams.set("secret", secret);
  url.searchParams.set("slug", slug);

  return NextResponse.redirect(url);
}
