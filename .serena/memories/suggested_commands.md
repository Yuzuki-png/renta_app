# 推奨コマンド

## 開発サーバー

```bash
npm run dev          # 開発サーバー起動 (ポート3002)
```

## ビルド・デプロイ

```bash
npm run build        # 本番ビルド
npm run start        # 本番サーバー起動
```

## コード品質

```bash
npm run lint         # ESLint実行
npx prettier --write .  # Prettierフォーマット実行
```

## データベース

```bash
npx prisma migrate dev    # マイグレーション実行
npx prisma generate      # 型生成
npx prisma studio        # Prisma Studio起動
npm run db:seed          # シードデータ投入
```

## Docker

```bash
docker-compose up -d     # データベース起動
docker-compose down      # データベース停止
```

## 一般的な開発フロー

1. コード変更
2. `npx prettier --write .` でフォーマット
3. `npm run lint` でリンターチェック
4. データベーススキーマ変更時は `npx prisma migrate dev`
5. `npm run build` でビルドテスト

## システムコマンド (macOS)

- `ls` - ファイル一覧
- `cd` - ディレクトリ移動
- `grep` - テキスト検索
- `find` - ファイル検索
- `git` - バージョン管理

## 注意事項

- コード変更後は必ずPrettierを実行する
- データベーススキーマ変更時は必ずマイグレーション実行
- タスク完了時は`npm run lint`と`npm run build`を実行して確認
