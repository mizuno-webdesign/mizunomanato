import { createHmac, timingSafeEqual } from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// Sanity の Publish Webhook から呼ばれるエンドポイント。
// 新規記事・事例の公開を即座に sitemap.xml 等へ反映させる（ISR の自然な再検証を待たない）。
// 署名は Sanity 公式方式（ヘッダー sanity-webhook-signature、HMAC-SHA256 + Base64url）で検証する。
// https://www.sanity.io/docs/webhooks#verifying-signatures

function verifySignature(body: string, signatureHeader: string, secret: string): boolean {
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((part) => part.split("=", 2) as [string, string])
  );
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("base64url");

  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signature);
  if (expectedBuf.length !== actualBuf.length) return false;
  return timingSafeEqual(expectedBuf, actualBuf);
}

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const signatureHeader = request.headers.get("sanity-webhook-signature");
  if (!signatureHeader) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const body = await request.text();
  if (!verifySignature(body, signatureHeader, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let payload: any = {};
  try {
    payload = JSON.parse(body);
  } catch {
    // ボディが空、または JSON でない場合も sitemap・一覧だけは更新する
  }

  const revalidated = ["/sitemap.xml", "/articles", "/works"];
  revalidatePath("/sitemap.xml");
  revalidatePath("/articles");
  revalidatePath("/works");

  const slug: string | undefined = payload?.slug?.current;
  const type: string | undefined = payload?._type;
  if (slug && type === "article") {
    revalidatePath(`/articles/${slug}`);
    revalidated.push(`/articles/${slug}`);
  } else if (slug && type === "work") {
    revalidatePath(`/works/${slug}`);
    revalidated.push(`/works/${slug}`);
  }

  return NextResponse.json({ revalidated, now: Date.now() });
}
