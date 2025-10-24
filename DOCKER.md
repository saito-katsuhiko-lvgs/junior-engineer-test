# Docker 使用ガイド

このプロジェクトは完全にDocker化されており、簡単に開発環境を構築できます。

## 🎯 構成

docker-compose.ymlには以下のサービスが含まれています：

### サービス一覧

| サービス | 説明 | ポート | コンテナ名 |
|---------|------|--------|-----------|
| **postgres** | PostgreSQL 14 データベース | 5432 | junior-test-db |
| **pgadmin** | データベース管理ツール | 5050 | junior-test-pgadmin |
| **backend** | Node.js + Express API | 3000 | junior-test-backend |
| **frontend** | React + Vite フロントエンド | 5173 | junior-test-frontend |

### ボリューム

- `postgres_data`: PostgreSQLのデータを永続化
- `backend_node_modules`: バックエンドのnode_modulesをキャッシュ
- `frontend_node_modules`: フロントエンドのnode_modulesをキャッシュ

## 🚀 クイックスタート

### 初回起動

```bash
# プロジェクトルートで実行
docker-compose up -d

# ログを確認（Ctrl+Cで終了）
docker-compose logs -f
```

初回起動時には以下が自動的に実行されます：
1. ✅ PostgreSQLコンテナの起動
2. ✅ データベーススキーマの作成（schema.sql）
3. ✅ カテゴリと初期ユーザーのシード（seed.ts）
4. ✅ バックエンドAPIの起動
5. ✅ フロントエンドの起動

### アクセス先

起動後、以下のURLにアクセスできます：

- **フロントエンド**: http://localhost:5173
- **バックエンドAPI**: http://localhost:3000
- **ヘルスチェック**: http://localhost:3000/health
- **pgAdmin**: http://localhost:5050

## 📋 よく使うコマンド

### サービス管理

```bash
# すべてのサービスを起動
docker-compose up -d

# すべてのサービスを停止
docker-compose down

# サービスを停止してボリュームも削除（データが消えます）
docker-compose down -v

# 特定のサービスだけ起動
docker-compose up -d postgres backend

# 特定のサービスだけ再起動
docker-compose restart backend

# サービスの状態を確認
docker-compose ps
```

### ログ確認

```bash
# すべてのログをリアルタイム表示
docker-compose logs -f

# 特定のサービスのログだけ表示
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# 最新100行だけ表示
docker-compose logs --tail=100 backend
```

### コンテナ内でコマンド実行

```bash
# バックエンドコンテナに入る
docker-compose exec backend sh

# フロントエンドコンテナに入る
docker-compose exec frontend sh

# PostgreSQLに接続
docker-compose exec postgres psql -U postgres -d junior_engineer_test

# バックエンドでテスト実行
docker-compose exec backend npm test

# データベースのシードを再実行
docker-compose exec backend npm run seed
```

### イメージとビルド

```bash
# イメージを再ビルド
docker-compose build

# キャッシュを使わずに再ビルド
docker-compose build --no-cache

# イメージを再ビルドして起動
docker-compose up -d --build

# 特定のサービスだけ再ビルド
docker-compose build backend
```

### データベース管理

```bash
# データベースのバックアップ
docker-compose exec postgres pg_dump -U postgres junior_engineer_test > backup.sql

# バックアップからリストア
cat backup.sql | docker-compose exec -T postgres psql -U postgres -d junior_engineer_test

# データベースをリセット（すべてのデータを削除）
docker-compose down -v
docker-compose up -d
```

## 🔧 pgAdmin の使い方

### 初回セットアップ

1. http://localhost:5050 にアクセス
2. 以下でログイン：
   - Email: `admin@example.com`
   - Password: `admin`

3. サーバーを追加：
   - 右クリック「Servers」→「Register」→「Server」
   - **General タブ**:
     - Name: `Junior Test DB`
   - **Connection タブ**:
     - Host: `postgres`（コンテナ名）
     - Port: `5432`
     - Database: `junior_engineer_test`
     - Username: `postgres`
     - Password: `password`

## 🐛 トラブルシューティング

### ポートが既に使用されている

```bash
# 使用中のポートを確認
lsof -i :5432  # PostgreSQL
lsof -i :3000  # Backend
lsof -i :5173  # Frontend
lsof -i :5050  # pgAdmin

# docker-compose.yml でポート番号を変更
# 例: "5433:5432" に変更
```

### コンテナが起動しない

```bash
# ログを確認
docker-compose logs backend

# コンテナの状態を確認
docker-compose ps

# コンテナを完全にクリーンアップして再起動
docker-compose down -v
docker-compose up -d --build
```

### データベース接続エラー

```bash
# PostgreSQLが起動しているか確認
docker-compose ps postgres

# PostgreSQLのログを確認
docker-compose logs postgres

# ヘルスチェックを確認
docker-compose exec postgres pg_isready -U postgres
```

### ホットリロードが効かない

```bash
# ボリュームマウントを確認
docker-compose config

# コンテナを再起動
docker-compose restart backend frontend
```

### node_modules の問題

```bash
# ボリュームを削除して再作成
docker-compose down -v
docker-compose up -d --build

# または、コンテナ内で再インストール
docker-compose exec backend npm install
docker-compose exec frontend npm install
```

## 🎨 開発ワークフロー

### 新しいnpmパッケージを追加

```bash
# バックエンドにパッケージを追加
docker-compose exec backend npm install <package-name>

# フロントエンドにパッケージを追加
docker-compose exec frontend npm install <package-name>

# package.jsonが更新されたら、イメージを再ビルド
docker-compose up -d --build
```

### マイグレーションを追加

```bash
# backend/src/database/migrations/ にSQLファイルを追加

# コンテナを再起動してマイグレーションを実行
docker-compose restart backend
```

### 環境変数の変更

```bash
# docker-compose.yml の environment セクションを編集

# 変更を反映
docker-compose up -d --force-recreate backend
```

## 📦 本番環境用のビルド

開発用の`Dockerfile.dev`とは別に、本番用の`Dockerfile`も用意されています。

### バックエンドの本番ビルド

```bash
cd backend
docker build -t junior-test-backend:prod .
docker run -d -p 3000:3000 --env-file .env.production junior-test-backend:prod
```

### フロントエンドの本番ビルド

```bash
cd frontend
docker build -t junior-test-frontend:prod .
docker run -d -p 80:80 junior-test-frontend:prod
```

## 🧹 クリーンアップ

### 開発用データをすべて削除

```bash
# すべてのコンテナとボリュームを削除
docker-compose down -v

# 使用していないイメージも削除
docker image prune -a
```

### 完全クリーンアップ

```bash
# プロジェクト関連のすべてを削除
docker-compose down -v --rmi all

# Dockerのすべてのキャッシュをクリア（他のプロジェクトにも影響）
docker system prune -a --volumes
```

## 💡 Tips

### バックグラウンドで起動

```bash
# -d オプションでデタッチドモード
docker-compose up -d
```

### リソース使用状況の確認

```bash
# コンテナのリソース使用状況
docker stats

# 特定のコンテナのみ
docker stats junior-test-backend
```

### シェルエイリアスの設定

`.bashrc` または `.zshrc` に追加：

```bash
alias dc='docker-compose'
alias dcup='docker-compose up -d'
alias dcdown='docker-compose down'
alias dclogs='docker-compose logs -f'
alias dcps='docker-compose ps'
```

使用例：
```bash
dcup          # docker-compose up -d
dclogs backend # docker-compose logs -f backend
```

## 📚 参考資料

- [Docker公式ドキュメント](https://docs.docker.com/)
- [Docker Compose公式ドキュメント](https://docs.docker.com/compose/)
- [PostgreSQL Dockerイメージ](https://hub.docker.com/_/postgres)
