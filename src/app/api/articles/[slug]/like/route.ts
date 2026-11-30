import { NextRequest, NextResponse } from "next/server";
import { previewClient } from "@/lib/sanity";
import { clientIp } from "@/lib/contactRateLimit";
import { takeLikeSlot } from "@/lib/likeRateLimit";

// このサイトのページから送られたかを調べる（お問い合わせフォームと同じ考え方）
function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// 記事の「いいね」を1増やす。ブラウザ側で多重押下はlocalStorageによって抑える前提なので、
// ここではごく軽い連打対策（レートリミット）だけ行う
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "送信できませんでした" }, { status: 403 });
  }

  if (!takeLikeSlot(clientIp(request.headers))) {
    return NextResponse.json({ error: "しばらくたってから、もう一度お試しください" }, { status: 429 });
  }

  const { slug } = await params;

  try {
    const article = await previewClient.fetch(
      `*[_type == "article" && slug.current == $slug][0]{_id}`,
      { slug }
    );
    if (!article) {
      return NextResponse.json({ error: "記事が見つかりません" }, { status: 404 });
    }

    const result = await previewClient
      .patch(article._id)
      .setIfMissing({ likeCount: 0 })
      .inc({ likeCount: 1 })
      .commit({ returnDocuments: true });

    return NextResponse.json({ likeCount: result.likeCount ?? 0 });
  } catch (e) {
    console.error("Like error:", e);
    return NextResponse.json(
      { error: "更新に失敗しました", detail: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
