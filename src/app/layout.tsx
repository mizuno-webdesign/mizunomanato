import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { draftMode } from "next/headers";
import { headers } from "next/headers";
import { outfit } from "@/lib/fonts";
import PlexFallback from "@/components/PlexFallback";
import { siteSans } from "@/lib/siteSans";
import "./globals.css";
import ClickTracker from "@/components/ClickTracker";
import InlineScript from "@/components/InlineScript";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "@/lib/theme";
import { INTRO_HEAD_SCRIPT } from "@/lib/intro";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL, pageMetadata } from "@/lib/site";

const GA_ID = "G-377SE17230";
const CLARITY_ID = "zlrzg5ljzd";

export const metadata: Metadata = {
  ...pageMetadata({ path: "/", title: SITE_TITLE, description: SITE_DESCRIPTION }),
  // canonical は各ページで指定する（ここに置くと、指定のないページが TOP 扱いになるため）
  alternates: undefined,
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "u6UKhn9XOMoMHEZIoU3GJ3fflf7q5NiMu1QkTYScd-k",
  },
};

// スマホのブラウザ上部の色は、ページ上端の地の色に合わせる。明るい表示と暗い表示の両方に対応する。
// 切り替えボタンで端末の設定と違う表示を選んだときは、ThemeToggle が色を書き換える。
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 自分の確認作業（Sanity Studio、下書きのプレビュー）はGAに送らない
  const [{ isEnabled: isDraft }, hdrs] = await Promise.all([draftMode(), headers()]);
  const isStudio = hdrs.get("x-is-studio") === "1";
  const shouldTrack = !isDraft && !isStudio;

  return (
    // data-scroll-behavior：画面を移るときは、なめらかスクロールを一時的に切る（Next 16 の指定）
    // data-theme は下のスクリプトが描画の前に付けるため、サーバーの出力との違いは警告しない
    <html lang="ja" data-scroll-behavior="smooth" className={`${siteSans.variable} ${outfit.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={THEME_INIT_SCRIPT} />
        <InlineScript html={INTRO_HEAD_SCRIPT} />
        {/* 本体（大きい）は、ページの読み込みが終わって手が空いてから読み込む。下の ga-init は先に動くので、
            それまでの操作の記録は dataLayer にたまり、本体が届いてから送られる。
            Sanity Studio（/studio）と下書きのプレビュー（Draft Mode）では、自分の確認作業が
            数字に混ざらないよう、タグ自体を出力しない。 */}
        {shouldTrack && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="lazyOnload"
            />
            <Script id="ga-init" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}</Script>
            {/* Microsoft Clarity（ヒートマップ・セッション録画。社長指示 2026-11-30） */}
            <Script id="clarity-init" strategy="lazyOnload">{`
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${CLARITY_ID}");
            `}</Script>
          </>
        )}
      </head>
      <body>
        {children}
        <ClickTracker />
        <PlexFallback />
      </body>
    </html>
  );
}
