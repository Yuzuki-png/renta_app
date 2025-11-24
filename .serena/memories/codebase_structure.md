# コードベース構造

## ルートディレクトリ

```
renta/
├── .dockerignore       # Docker除外ファイル
├── .env / .env.local   # 環境変数
├── .gitignore         # Git除外ファイル
├── .prettierrc        # Prettier設定
├── CLAUDE.md          # Claude向け指示書
├── README.md          # プロジェクト説明
├── components.json    # shadcn/ui設定
├── docker-compose.yml # Docker Compose設定
├── Dockerfile         # Docker設定
├── eslint.config.mjs  # ESLint設定
├── next.config.ts     # Next.js設定
├── package.json       # NPM設定・依存関係
├── postcss.config.mjs # PostCSS設定
├── tailwind.config.ts # Tailwind CSS設定
└── tsconfig.json      # TypeScript設定
```

## src/ディレクトリ

```
src/
├── middleware.ts      # Next.js middleware (認証等)
├── app/              # Next.js App Router
│   ├── layout.tsx    # ルートレイアウト
│   ├── page.tsx      # ホームページ
│   ├── globals.css   # グローバルCSS
│   ├── api/          # API routes
│   ├── login/        # ログインページ
│   ├── setup/        # 初期セットアップ
│   ├── vehicle-management/ # 車両管理
│   ├── rental/       # 貸出点検
│   └── return/       # 返却点検
├── components/       # Reactコンポーネント
│   ├── ui/          # shadcn/uiコンポーネント
│   ├── VehicleCard.tsx      # 車両カード
│   ├── VehicleDiagram.tsx   # 車両図面
│   ├── DamageModal.tsx      # 損傷記録モーダル
│   ├── SignaturePad.tsx     # デジタル署名
│   ├── CameraCapture.tsx    # カメラ撮影
│   ├── DamageComparison.tsx # 損傷比較
│   └── Dashboard.tsx        # ダッシュボード
├── lib/              # ユーティリティライブラリ
│   ├── api/          # API関連ユーティリティ
│   ├── validations/  # Zodバリデーション
│   ├── prisma.ts     # Prismaクライアント
│   ├── utils.ts      # 汎用ユーティリティ
│   ├── auth.ts       # 認証ユーティリティ
│   ├── email-service.ts     # メール送信
│   ├── pdf-generator.ts     # PDF生成
│   └── calculations.ts      # 計算ロジック
├── services/         # ビジネスロジック
├── types/           # TypeScript型定義
└── app/favicon.ico  # ファビコン
```

## prisma/ディレクトリ

```
prisma/
├── schema.prisma    # データベーススキーマ定義
├── seed.ts          # シードデータ
└── migrations/      # マイグレーションファイル
```

## 主要ページ構成

- `/` - ホーム/ダッシュボード
- `/setup` - 店舗初期設定
- `/login` - 店舗ログイン
- `/vehicle-management` - 車両管理
- `/rental` - 貸出時点検
- `/return` - 返却時点検

## API構成

- 各機能に対応するAPI endpoints
- Prismaを通じたデータベース操作
- NextAuth.jsによる認証API
