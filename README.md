# ジュニアエンジニアテストシステム

ジュニアエンジニアの教育終了タイミングを定量的に測定するためのテストサービス。

## プロジェクト構造

```
├── backend/                 # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── database/       # データベース関連
│   │   │   ├── config.ts   # DB接続設定
│   │   │   ├── schema.sql  # データベーススキーマ
│   │   │   ├── migrate.ts  # マイグレーション実行
│   │   │   └── seed.ts     # 初期データ投入
│   │   ├── types/          # TypeScript型定義
│   │   └── index.ts        # エントリーポイント
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/               # React + TypeScript フロントエンド
│   ├── src/
│   │   ├── types/          # TypeScript型定義
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── index.html
└── README.md
```

## セットアップ手順

### 🐳 Docker を使う場合（推奨）

最も簡単な方法です。PostgreSQLのインストールは不要です。

#### 前提条件
- Docker Desktop または Docker Engine
- Docker Compose

#### 起動方法

```bash
# すべてのサービスを起動（初回は時間がかかります）
docker-compose up -d

# ログを確認
docker-compose logs -f

# サービスの状態を確認
docker-compose ps
```

起動後、以下にアクセスできます：
- **フロントエンド**: http://localhost:5173
- **バックエンド**: http://localhost:3000
- **pgAdmin** (DB管理): http://localhost:5050
  - Email: admin@example.com
  - Password: admin

#### よく使うコマンド

```bash
# サービスを停止
docker-compose down

# サービスを停止してボリュームも削除（DBデータも削除）
docker-compose down -v

# 特定のサービスのログを確認
docker-compose logs -f backend

# コンテナに入る
docker-compose exec backend sh
docker-compose exec postgres psql -U postgres -d junior_engineer_test

# イメージを再ビルド
docker-compose build

# イメージを再ビルドして起動
docker-compose up -d --build
```

### 💻 ローカル環境で直接実行する場合

#### 前提条件
- Node.js (v18以上)
- PostgreSQL (v13以上)
- npm または yarn

#### 1. データベースセットアップ

PostgreSQLデータベースを作成:

```sql
CREATE DATABASE junior_engineer_test;
```

#### 2. バックエンドセットアップ

```bash
cd backend
npm install
cp .env.example .env
# .envファイルを編集してデータベース接続情報を設定
npm run migrate  # データベーススキーマ作成
npm run seed     # 初期データ投入
npm run dev      # 開発サーバー起動 (http://localhost:3000)
```

#### 3. フロントエンドセットアップ

```bash
cd frontend
npm install
npm run dev      # 開発サーバー起動 (http://localhost:5173)
```

#### 4. ワンコマンド起動（シェルスクリプト）

```bash
# すべてのセットアップと起動を自動化
./start-dev.sh
```

## 技術カテゴリ

システムは以下の7つの技術カテゴリで構成されています:

1. **フロントエンド** - HTML、CSS、JavaScript、React、Vue.jsなど
2. **バックエンド** - Node.js、Python、Java、API設計など
3. **アプリケーション設計** - システム設計、アーキテクチャパターンなど
4. **DB** - データベース設計、SQL、NoSQLなど
5. **インフラ（AWS）** - AWSサービス、クラウドインフラなど
6. **コンテナ** - Docker、Kubernetesなど
7. **Git操作** - Git、GitHub、バージョン管理など

## 機能概要

### 受験者機能
- テスト受験（7カテゴリから各5問、計35問のランダム出題）
- テストの中断と再開機能
- カテゴリ別スコア表示
- 受験履歴の確認
- 個人統計の閲覧（受験回数、平均スコア、最高スコア）
- リアルタイム進捗表示

### 管理者機能
- 問題の作成、編集、削除（複数選択肢対応）
- カテゴリ管理（有効/無効切り替え）
- 全ユーザーの結果閲覧
- システム統計の確認（総ユーザー数、セッション数、平均スコアなど）
- カテゴリ別分析
- ユーザー別統計表示

### システム機能
- JWT認証によるセキュアなアクセス制御
- ロールベースアクセス制御（管理者/受験者）
- セッション管理（進行中、完了、中断）
- 自動スコア計算
- AWS RDS対応

## デフォルトユーザー

初期データには以下のテストユーザーが含まれています：

**管理者**
- メール: admin@example.com
- パスワード: password123

**受験者**
- メール: examinee@example.com
- パスワード: password123

## 主要APIエンドポイント

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `GET /api/auth/me` - 現在のユーザー情報取得

### テスト（受験者）
- `POST /api/test/start` - テスト開始
- `GET /api/test/active` - 進行中のテスト取得
- `POST /api/test/answer` - 回答送信
- `POST /api/test/complete` - テスト完了
- `POST /api/test/abandon` - テスト中断
- `GET /api/test/history` - テスト履歴取得

### 管理者
- `GET /api/admin/questions` - 問題一覧
- `POST /api/admin/questions` - 問題作成
- `GET /api/admin/categories` - カテゴリ一覧
- `GET /api/admin/results/statistics` - システム統計

## テスト

### バックエンドテスト
```bash
cd backend
npm test                # 全テスト実行（240以上のテスト）
npm run test:watch      # ウォッチモード
npm run test:coverage   # カバレッジ確認
```

### フロントエンドビルド
```bash
cd frontend
npm run build           # プロダクションビルド
```

## 開発環境

- **Backend**: Node.js + Express + TypeScript + PostgreSQL + Vitest
- **Frontend**: React + TypeScript + Vite + React Router
- **Database**: PostgreSQL (開発環境) / AWS RDS (本番環境)
- **Deployment**: AWS (S3 + CloudFront + ECS/EC2 + RDS)