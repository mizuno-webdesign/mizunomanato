import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { client } from "@/lib/sanity";

// 下書き記事のプレビューを開始するエンドポイント。
// /api/draft?secret=...&slug=xxx で呼ぶと、Draft Modeを有効にして記事詳細へ飛ぶ
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const secret = searchParams.get("secret");
  const slug = searchParams.get("slug");

  if (!secret || secret !== process.env.SANITY_PREVIEW_SECRET) {
    return new Response("Invalid secret", { status: 401 });
  }
  if (!slug) {
    return new Response("Missing slug", { status: 400 });
  }

  const article = await client.fetch(
    `*[_type == "article" && slug.current == $slug][0]{ slug }`,
    { slug }
  );
  if (!article) {
    return new Response("Article not found", { status: 404 });
  }

  const draft = await draftMode();
  draft.enable();

  redirect(`/articles/${article.slug.current}`);
}
