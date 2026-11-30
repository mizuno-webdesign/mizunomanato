import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// GAタグを出すかどうかの判定に使うため、/studio配下かをヘッダーに乗せてlayoutへ渡す
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const isStudio = request.nextUrl.pathname.startsWith("/studio");
  response.headers.set("x-is-studio", isStudio ? "1" : "0");
  return response;
}

export const config = {
  matcher: "/:path*",
};
