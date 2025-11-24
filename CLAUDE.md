# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
全て日本語で答えてください。

## プロジェクト概要

レンタカー業界向けのデジタル点検管理システム。タブレット/スマートフォン対応の Web アプリケーションで、従来の紙ベースの点検記録をデジタル化し、貸出・返却時の車両点検を効率化する。

## 技術スタック

- **フロントエンド**: Next.js 16.0.0 (App Router) + TypeScript + Tailwind CSS
- **UI**: Radix UI + shadcn/ui コンポーネントシステム
- **バックエンド**: Prisma + PostgreSQL
- **認証**: NextAuth.js
- **開発環境**: Docker Compose (dev.log 参照)

## 主要コマンド

```bash
# 開発サーバー起動
npm run dev

# 本番ビルド
npm run build

# 本番サーバー起動
npm run start

# リンター実行
npm run lint

# データベースマイグレーション
npx prisma migrate dev

# Prisma Studio起動
npx prisma studio

# 型生成
npx prisma generate
```

## アプリケーションフロー

1. **初期セットアップ** (`/setup`): 店舗情報登録
2. **ログイン** (`/login`): 店舗認証
3. **車両管理** (`/vehicle-management`): 車両の CRUD 操作
4. **貸出点検** (`/rental`): 出発前点検とデジタル署名
5. **返却点検** (`/return`): 返却時点検と損傷記録

## 主要な機能特徴

### インタラクティブな車両ダメージマッピング

- SVG ベースの車両図面上でのクリック操作
- 損傷箇所の視覚的マーキング
- 損傷レベル（軽微/中程度/重大）の分類

### 写真撮影機能

- カメラ API 統合によるリアルタイム撮影
- プレビュー機能付き
- Base64 エンコーディングでのデータ保存

### デジタル署名

- Canvas API ベースの手書き署名
- 署名データの Base64 保存
- 点検完了の証跡管理

## UI/UX の特徴

- **レスポンシブデザイン**: タブレット/スマートフォン対応
- **タッチ操作最適化**: 現場作業員向けの大きなボタン
- **直感的ナビゲーション**: ステップバイステップのフロー
- **視覚的フィードバック**: 進捗表示とステータス管理

## 開発時の注意点

- コード変更後 npx prettier --write . を実行して全ファイルに prettier を適応
- 型安全性を重視した TypeScript 実装
- Prisma スキーマ変更時は必ずマイグレーション実行
- 認証状態の適切な管理（ミドルウェア経由）
- モバイル環境でのテスト必須（実際の使用環境）
