import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// プレビュー（Draft Mode）を終了するエンドポイント
export async function GET() {
  const draft = await draftMode();
  draft.disable();
  redirect("/");
}
