# コード規約・スタイル

## TypeScript設定

- **strictモード**: 有効
- **target**: ES2017
- **jsx**: react-jsx
- **絶対パス**: `@/*` for `./src/*`

## Prettier設定

- **printWidth**: 100文字
- **singleQuote**: true (シングルクォート使用)
- **trailingComma**: es5 (ES5準拠)
- **endOfLine**: auto

## ESLint設定

- Next.js推奨設定使用
- TypeScript対応
- Core Web Vitals準拠

## ファイル命名規則

- **コンポーネント**: PascalCase (例: VehicleCard.tsx)
- **ユーティリティ**: kebab-case (例: api-client.ts)
- **API routes**: kebab-case or camelCase

## ディレクトリ構造

```
src/
├── app/              # Next.js App Router pages
├── components/       # React components
│   └── ui/          # shadcn/ui components
├── lib/             # Utility libraries
│   ├── api/         # API utilities
│   └── validations/ # Zod schemas
├── services/        # Business logic
└── types/          # TypeScript types
```

## コンポーネント規約

- React functional components使用
- TypeScript interfaceでprops定義
- Radix UI + shadcn/uiコンポーネント活用
- Tailwind CSSでスタイリング

## データベース規約

- Prisma schema使用
- snake_case マッピング (`@map`)
- cuidをID使用
- createdAt/updatedAt自動管理

## API規約

- Next.js API Routes使用
- Zodによるバリデーション
- エラーハンドリング標準化
- TypeScript型安全性確保

## 開発ガイドライン

- 型安全性を最優先
- モバイル環境での使用を考慮
- アクセシビリティ対応
- パフォーマンス最適化
