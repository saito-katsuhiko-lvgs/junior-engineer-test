# 設計書

## 概要

ジュニアエンジニア教育テストサービスは、7つの技術カテゴリで構成された知識評価システムです。AWS RDSを使用したスケーラブルなアーキテクチャで、最大3人の同時受験をサポートします。

## アーキテクチャ

### システム構成

```
Frontend (React + TypeScript)
    ↓ HTTP/HTTPS
Backend (Node.js + Express + TypeScript)
    ↓ SQL
Database (AWS RDS PostgreSQL)
```

### デプロイメント構成

- **Frontend**: AWS S3 + CloudFront
- **Backend**: AWS ECS または EC2
- **Database**: AWS RDS PostgreSQL
- **Load Balancer**: AWS ALB

## データベース設計

### ERD概要

```mermaid
erDiagram
    USERS ||--o{ TEST_SESSIONS : takes
    TEST_SESSIONS ||--o{ TEST_ANSWERS : contains
    CATEGORIES ||--o{ QUESTIONS : belongs_to
    QUESTIONS ||--o{ TEST_ANSWERS : answered_for
    QUESTIONS ||--o{ QUESTION_OPTIONS : has

    USERS {
        uuid id PK
        varchar name
        varchar email
        enum role
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        uuid id PK
        varchar name
        varchar description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    QUESTIONS {
        uuid id PK
        uuid category_id FK
        text question_text
        text explanation
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    QUESTION_OPTIONS {
        uuid id PK
        uuid question_id FK
        text option_text
        boolean is_correct
        int option_order
        timestamp created_at
    }

    TEST_SESSIONS {
        uuid id PK
        uuid user_id FK
        enum status
        timestamp started_at
        timestamp completed_at
        decimal total_score
        timestamp created_at
        timestamp updated_at
    }

    TEST_ANSWERS {
        uuid id PK
        uuid test_session_id FK
        uuid question_id FK
        uuid selected_option_id FK
        boolean is_correct
        timestamp answered_at
    }
```

### テーブル詳細設計

#### USERS テーブル
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'examinee')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### CATEGORIES テーブル
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### QUESTIONS テーブル
```sql
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    explanation TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### QUESTION_OPTIONS テーブル
```sql
CREATE TABLE question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    option_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(question_id, option_order)
);
```

#### TEST_SESSIONS テーブル
```sql
CREATE TABLE test_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    total_score DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### TEST_ANSWERS テーブル
```sql
CREATE TABLE test_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_session_id UUID NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_option_id UUID REFERENCES question_options(id) ON DELETE SET NULL,
    is_correct BOOLEAN,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(test_session_id, question_id)
);
```

### インデックス設計

```sql
-- パフォーマンス向上のためのインデックス
CREATE INDEX idx_questions_category_active ON questions(category_id, is_active);
CREATE INDEX idx_question_options_question ON question_options(question_id);
CREATE INDEX idx_test_sessions_user_status ON test_sessions(user_id, status);
CREATE INDEX idx_test_answers_session ON test_answers(test_session_id);
CREATE INDEX idx_test_answers_question ON test_answers(question_id);
```

## コンポーネント設計

### バックエンドAPI設計

#### 認証・ユーザー管理
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト
- `GET /api/users/profile` - プロフィール取得

#### 問題管理（管理者用）
- `GET /api/admin/categories` - カテゴリ一覧
- `POST /api/admin/categories` - カテゴリ作成
- `GET /api/admin/questions` - 問題一覧
- `POST /api/admin/questions` - 問題作成
- `PUT /api/admin/questions/:id` - 問題更新
- `DELETE /api/admin/questions/:id` - 問題削除

#### テスト受験
- `POST /api/test/start` - テスト開始
- `GET /api/test/session/:id` - セッション情報取得
- `POST /api/test/answer` - 回答送信
- `POST /api/test/complete` - テスト完了

#### 結果管理
- `GET /api/results/session/:id` - セッション結果
- `GET /api/admin/results` - 全結果一覧（管理者用）

### フロントエンド設計

#### ページ構成
- `/login` - ログインページ
- `/dashboard` - ダッシュボード
- `/test` - テスト受験ページ
- `/results` - 結果表示ページ
- `/admin/questions` - 問題管理ページ（管理者用）
- `/admin/results` - 結果管理ページ（管理者用）

#### 状態管理
- React Context + useReducer を使用
- ユーザー認証状態
- テストセッション状態
- 問題・回答状態

## エラーハンドリング

### データベースエラー
- 接続エラー: リトライ機構
- 制約違反: 適切なエラーメッセージ
- トランザクション失敗: ロールバック

### API エラー
- 400 Bad Request: バリデーションエラー
- 401 Unauthorized: 認証エラー
- 403 Forbidden: 権限エラー
- 404 Not Found: リソース未発見
- 500 Internal Server Error: サーバーエラー

### フロントエンドエラー
- ネットワークエラー: リトライ機構
- バリデーションエラー: フォーム表示
- 認証エラー: ログインページリダイレクト

## テスト戦略

### 単体テスト
- データベースモデルのテスト
- API エンドポイントのテスト
- React コンポーネントのテスト

### 統合テスト
- API とデータベースの統合テスト
- フロントエンドとバックエンドの統合テスト

### E2Eテスト
- テスト受験フローの完全テスト
- 管理者機能のテスト

## セキュリティ考慮事項

### 認証・認可
- JWT トークンベース認証
- ロールベースアクセス制御
- セッション管理

### データ保護
- パスワードハッシュ化
- SQL インジェクション対策
- XSS 対策
- CSRF 対策

### AWS セキュリティ
- RDS 暗号化
- VPC セキュリティグループ
- IAM ロール最小権限