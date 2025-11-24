import { withAuth } from 'next-auth/middleware';

export default withAuth(
  function middleware() {
    // ここで追加のミドルウェアロジックを実装可能
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // 認証が必要なパスの設定
        const { pathname } = req.nextUrl;

        // ログインページとセットアップページは認証不要
        if (pathname.startsWith('/login') || pathname.startsWith('/setup')) {
          return true;
        }

        // APIルートは認証不要（内部で認証チェック）
        if (pathname.startsWith('/api/auth')) {
          return true;
        }

        // その他のページは認証必須
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * すべてのリクエストパスにマッチ、ただし以下を除く:
     * - api (APIルート)
     * - _next/static (静的ファイル)
     * - _next/image (画像最適化ファイル)
     * - favicon.ico (ファビコン)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
};
