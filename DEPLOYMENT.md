# デプロイメントガイド

このドキュメントでは、ジュニアエンジニアテストシステムをAWS環境にデプロイする手順を説明します。

## アーキテクチャ概要

```
[CloudFront] → [S3 (Frontend)]
                ↓
[ALB] → [ECS/EC2 (Backend)] → [RDS PostgreSQL]
```

## 前提条件

- AWSアカウント
- AWS CLI設定済み
- Node.js 18以上
- PostgreSQL クライアント

## 1. データベースのセットアップ（AWS RDS）

### 1.1 RDSインスタンスの作成

```bash
# RDSインスタンスを作成（AWS Management Consoleまたはaws cli）
aws rds create-db-instance \
  --db-instance-identifier junior-engineer-test-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 14.7 \
  --master-username admin \
  --master-user-password <your-secure-password> \
  --allocated-storage 20 \
  --vpc-security-group-ids <your-security-group-id> \
  --db-name junior_engineer_test \
  --backup-retention-period 7 \
  --publicly-accessible false
```

### 1.2 セキュリティグループの設定

- インバウンドルール: PostgreSQL (5432) をバックエンドのセキュリティグループから許可

### 1.3 データベースの初期化

```bash
# RDSエンドポイントに接続
psql -h <rds-endpoint> -U admin -d junior_engineer_test

# または、バックエンドからマイグレーション実行
cd backend
npm run db:init
```

## 2. バックエンドのデプロイ

### 2.1 環境変数の設定

本番環境用の `.env` ファイルを作成：

```env
NODE_ENV=production
PORT=3000

# RDS接続情報
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_PORT=5432
DB_NAME=junior_engineer_test
DB_USER=admin
DB_PASSWORD=your_secure_password

# JWT設定（強力なランダム文字列を使用）
JWT_SECRET=your_production_jwt_secret_at_least_32_characters_long
JWT_EXPIRES_IN=7d

# CORS設定
CORS_ORIGIN=https://your-cloudfront-domain.cloudfront.net
```

### 2.2 ビルド

```bash
cd backend
npm install --production
npm run build
```

### 2.3 ECS/EC2へのデプロイ

#### オプションA: EC2インスタンス

```bash
# EC2インスタンスにSSH接続
ssh -i your-key.pem ec2-user@your-ec2-instance

# プロジェクトをクローン
git clone <your-repository-url>
cd junior-engineer-test/backend

# 依存関係のインストール
npm install --production

# PM2でプロセス管理
npm install -g pm2
pm2 start dist/server.js --name junior-engineer-test
pm2 save
pm2 startup
```

#### オプションB: ECS with Fargate

Dockerfileを作成：

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

```bash
# Dockerイメージのビルドとプッシュ
docker build -t junior-engineer-test-backend .
docker tag junior-engineer-test-backend:latest <your-ecr-repo>:latest
docker push <your-ecr-repo>:latest

# ECSタスク定義とサービスを作成（AWS Console または aws cli）
```

### 2.4 ALB（Application Load Balancer）の設定

- ターゲットグループを作成（ポート3000）
- ヘルスチェック: `/api/health` または `/api/auth/me`
- HTTPSリスナーを設定（SSL証明書をACMから取得）

## 3. フロントエンドのデプロイ

### 3.1 環境変数の設定

本番環境用の `.env` ファイルを作成：

```env
VITE_API_BASE_URL=https://your-alb-domain.region.elb.amazonaws.com/api
```

### 3.2 ビルド

```bash
cd frontend
npm install
npm run build
```

### 3.3 S3バケットの作成とデプロイ

```bash
# S3バケットを作成
aws s3 mb s3://junior-engineer-test-frontend

# 静的ウェブサイトホスティングを有効化
aws s3 website s3://junior-engineer-test-frontend \
  --index-document index.html \
  --error-document index.html

# ビルドファイルをアップロード
aws s3 sync dist/ s3://junior-engineer-test-frontend --delete

# バケットポリシーを設定（CloudFrontからのアクセスのみ許可）
```

### 3.4 CloudFrontディストリビューションの作成

```bash
# CloudFront ディストリビューションを作成
# - Origin: S3バケット
# - Default Root Object: index.html
# - Error Pages: 403, 404 → /index.html (for SPA routing)
# - SSL Certificate: ACMから証明書を取得
```

## 4. セキュリティ設定

### 4.1 セキュリティグループ

- **RDS**: バックエンドのセキュリティグループからのみポート5432を許可
- **Backend (EC2/ECS)**: ALBからのみポート3000を許可
- **ALB**: インターネットからポート443（HTTPS）を許可

### 4.2 IAMロール

- EC2/ECSタスク用のIAMロールを作成
- 必要な権限: CloudWatch Logs、RDSアクセス、Secrets Manager（シークレット管理の場合）

### 4.3 Secrets Manager（オプション）

機密情報をAWS Secrets Managerに保存：

```bash
aws secretsmanager create-secret \
  --name junior-engineer-test/db \
  --secret-string '{"username":"admin","password":"your_password"}'

aws secretsmanager create-secret \
  --name junior-engineer-test/jwt \
  --secret-string '{"secret":"your_jwt_secret"}'
```

## 5. モニタリングとログ

### 5.1 CloudWatch Logs

```bash
# ログストリームの確認
aws logs tail /aws/ecs/junior-engineer-test --follow
```

### 5.2 CloudWatch Alarms

以下のアラームを設定：
- CPU使用率 > 80%
- メモリ使用率 > 80%
- RDS接続数
- ALB 5xx エラー率
- バックエンドヘルスチェック失敗

### 5.3 Application Insights

AWS X-Rayを統合してリクエストトレーシングを有効化

## 6. バックアップとディザスタリカバリ

### 6.1 RDSバックアップ

```bash
# 自動バックアップの設定（作成時に設定済み）
# 手動スナップショット
aws rds create-db-snapshot \
  --db-instance-identifier junior-engineer-test-db \
  --db-snapshot-identifier junior-engineer-test-backup-$(date +%Y%m%d)
```

### 6.2 復元手順

```bash
# スナップショットから復元
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier junior-engineer-test-db-restored \
  --db-snapshot-identifier <snapshot-id>
```

## 7. CI/CD パイプライン（オプション）

### GitHub Actions の設定例

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and push Docker image
        run: |
          docker build -t backend ./backend
          docker tag backend:latest ${{ secrets.ECR_REPO }}:latest
          docker push ${{ secrets.ECR_REPO }}:latest
      - name: Update ECS service
        run: |
          aws ecs update-service --cluster <cluster-name> --service <service-name> --force-new-deployment

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build frontend
        run: |
          cd frontend
          npm install
          npm run build
      - name: Deploy to S3
        run: |
          aws s3 sync frontend/dist/ s3://junior-engineer-test-frontend --delete
      - name: Invalidate CloudFront
        run: |
          aws cloudfront create-invalidation --distribution-id <dist-id> --paths "/*"
```

## 8. トラブルシューティング

### データベース接続エラー

```bash
# セキュリティグループの確認
aws ec2 describe-security-groups --group-ids <sg-id>

# RDSエンドポイントの確認
aws rds describe-db-instances --db-instance-identifier junior-engineer-test-db
```

### CORS エラー

- バックエンドの `CORS_ORIGIN` 環境変数がCloudFrontのドメインと一致しているか確認
- ALBのリスナーがHTTPSを使用しているか確認

### パフォーマンスの問題

- RDSのCPU/メモリ使用率を確認
- ECS/EC2のスケーリング設定を確認
- CloudFrontキャッシュ設定を最適化

## 9. コスト最適化

- **RDS**: 本番以外の環境では db.t3.micro または db.t4g.micro を使用
- **ECS Fargate**: タスクサイズを最小限に（0.5 vCPU, 1GB RAM）
- **CloudFront**: 適切なTTL設定でオリジンへのリクエストを削減
- **S3**: ライフサイクルポリシーで古いログを削除

## 10. セキュリティチェックリスト

- [ ] すべての通信がHTTPSを使用
- [ ] RDSがパブリックアクセス不可
- [ ] JWT_SECRETが強力なランダム文字列
- [ ] データベース認証情報がSecrets Managerに保存
- [ ] セキュリティグループが最小権限の原則に従っている
- [ ] CloudFrontでAWS WAFを有効化（オプション）
- [ ] RDSで暗号化が有効
- [ ] 定期的なセキュリティパッチの適用

## サポート

デプロイに関する問題が発生した場合は、以下を確認してください：
- CloudWatch Logs
- RDSログ
- ALBアクセスログ
- セキュリティグループ設定
