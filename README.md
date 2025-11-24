# レンタカー管理アプリ

レンタカー管理アプリ

## 技術スタック

- **Framework**: Next.js 15 (App Router)
- **UI Library**: Chakra UI v3
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js v4
- **Language**: TypeScript
- **Container**: Docker Compose

## セットアップ

### 前提条件

- Visual Studio Code (VSCode) がインストールされていること。
- Docker および Docker Compose がインストールされていること。
- node.js v20.0.0 以上がインストールされていること。

### データベースの起動

```bash
docker-compose up -d
```

### 依存関係のインストール

Prisma Client の生成も同時に行われます。

```bash
npm i
```

### データベース

```bash
npx prisma migrate reset
```

### 開発サーバーの起動

VSCode で F5 を押下するか、以下のコマンドを実行

```bash
npm run dev
```

http://localhost:3003 にアクセスしてください。
