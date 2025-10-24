-- Sample Questions for Junior Engineer Test System
-- このファイルは開発・テスト用のサンプル問題を作成します

-- Get category IDs
DO $$
DECLARE
    frontend_id UUID;
    backend_id UUID;
    design_id UUID;
    db_id UUID;
    aws_id UUID;
    container_id UUID;
    git_id UUID;
BEGIN
    -- Get category IDs
    SELECT id INTO frontend_id FROM categories WHERE name = 'フロントエンド';
    SELECT id INTO backend_id FROM categories WHERE name = 'バックエンド';
    SELECT id INTO design_id FROM categories WHERE name = 'アプリケーション設計';
    SELECT id INTO db_id FROM categories WHERE name = 'DB';
    SELECT id INTO aws_id FROM categories WHERE name = 'インフラ（AWS）';
    SELECT id INTO container_id FROM categories WHERE name = 'コンテナ';
    SELECT id INTO git_id FROM categories WHERE name = 'Git操作';

    -- フロントエンド問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (frontend_id, 'Reactにおいてコンポーネントのローカルステートを管理するために使用するフックはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Reactにおいてコンポーネントのローカルステートを管理%'), 'useState', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Reactにおいてコンポーネントのローカルステートを管理%'), 'useEffect', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Reactにおいてコンポーネントのローカルステートを管理%'), 'useContext', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Reactにおいてコンポーネントのローカルステートを管理%'), 'useReducer', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (frontend_id, 'CSSのFlexboxで、子要素を主軸方向に中央揃えにするプロパティはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'CSSのFlexboxで、子要素を主軸方向に%'), 'justify-content: center', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'CSSのFlexboxで、子要素を主軸方向に%'), 'align-items: center', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'CSSのFlexboxで、子要素を主軸方向に%'), 'text-align: center', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'CSSのFlexboxで、子要素を主軸方向に%'), 'margin: auto', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (frontend_id, 'JavaScriptでDOMイベントの伝播を停止するメソッドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'JavaScriptでDOMイベントの伝播%'), 'stopPropagation()', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'JavaScriptでDOMイベントの伝播%'), 'preventDefault()', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'JavaScriptでDOMイベントの伝播%'), 'stopEvent()', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'JavaScriptでDOMイベントの伝播%'), 'cancelBubble()', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (frontend_id, 'Vue.jsで、親コンポーネントから子コンポーネントにデータを渡す仕組みは何ですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Vue.jsで、親コンポーネントから%'), 'Props', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Vue.jsで、親コンポーネントから%'), 'Emit', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Vue.jsで、親コンポーネントから%'), 'Computed', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Vue.jsで、親コンポーネントから%'), 'Watch', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (frontend_id, 'TypeScriptで、値がnullまたはundefinedでないことを保証する演算子はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'TypeScriptで、値がnullまたは%'), '!（非nullアサーション演算子）', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'TypeScriptで、値がnullまたは%'), '?（オプショナルチェイニング）', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'TypeScriptで、値がnullまたは%'), '??（Null合体演算子）', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'TypeScriptで、値がnullまたは%'), '&（型交差）', false, 4);

    -- バックエンド問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (backend_id, 'RESTful APIにおいて、リソースの更新に使用する適切なHTTPメソッドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'RESTful APIにおいて、リソースの更新%'), 'PUT または PATCH', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'RESTful APIにおいて、リソースの更新%'), 'POST', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'RESTful APIにおいて、リソースの更新%'), 'GET', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'RESTful APIにおいて、リソースの更新%'), 'DELETE', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (backend_id, 'Node.jsのExpressで、ミドルウェアを全てのルートに適用するメソッドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsのExpressで、ミドルウェアを%'), 'app.use()', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsのExpressで、ミドルウェアを%'), 'app.get()', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsのExpressで、ミドルウェアを%'), 'app.middleware()', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsのExpressで、ミドルウェアを%'), 'app.apply()', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (backend_id, 'JWTトークンはどの部分で構成されていますか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'JWTトークンはどの部分%'), 'Header、Payload、Signature', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'JWTトークンはどの部分%'), 'Header、Body、Footer', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'JWTトークンはどの部分%'), 'Username、Password、Token', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'JWTトークンはどの部分%'), 'Key、Value、Hash', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (backend_id, 'Node.jsでパスワードをハッシュ化する際に推奨されるライブラリはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsでパスワードをハッシュ化%'), 'bcrypt', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsでパスワードをハッシュ化%'), 'md5', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsでパスワードをハッシュ化%'), 'base64', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Node.jsでパスワードをハッシュ化%'), 'sha1', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (backend_id, 'CORSエラーを解決するために、サーバー側で設定する必要があるHTTPヘッダーはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'CORSエラーを解決するために%'), 'Access-Control-Allow-Origin', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'CORSエラーを解決するために%'), 'Content-Type', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'CORSエラーを解決するために%'), 'Authorization', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'CORSエラーを解決するために%'), 'Accept', false, 4);

    -- アプリケーション設計問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (design_id, 'MVCアーキテクチャにおいて、ビジネスロジックを管理する層はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'MVCアーキテクチャにおいて、ビジネスロジック%'), 'Model', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'MVCアーキテクチャにおいて、ビジネスロジック%'), 'View', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'MVCアーキテクチャにおいて、ビジネスロジック%'), 'Controller', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'MVCアーキテクチャにおいて、ビジネスロジック%'), 'Router', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (design_id, 'SOLID原則のうち、「単一責任の原則」を表すのはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'SOLID原則のうち、「単一責任%'), 'S - Single Responsibility Principle', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'SOLID原則のうち、「単一責任%'), 'O - Open/Closed Principle', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'SOLID原則のうち、「単一責任%'), 'L - Liskov Substitution Principle', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'SOLID原則のうち、「単一責任%'), 'I - Interface Segregation Principle', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (design_id, 'デザインパターンの「Factory Pattern」の主な目的は何ですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'デザインパターンの「Factory Pattern」%'), 'オブジェクトの生成ロジックをカプセル化する', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'デザインパターンの「Factory Pattern」%'), 'オブジェクトを一つだけ生成する', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'デザインパターンの「Factory Pattern」%'), 'オブジェクトの状態を監視する', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'デザインパターンの「Factory Pattern」%'), 'オブジェクトをコピーする', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (design_id, 'マイクロサービスアーキテクチャの利点として正しいものはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'マイクロサービスアーキテクチャの利点%'), '各サービスを独立してデプロイできる', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'マイクロサービスアーキテクチャの利点%'), 'すべてのコードが一つのリポジトリにある', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'マイクロサービスアーキテクチャの利点%'), 'データベースが一つしかない', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'マイクロサービスアーキテクチャの利点%'), 'サービス間の通信が不要', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (design_id, 'リポジトリパターンの主な目的は何ですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'リポジトリパターンの主な目的%'), 'データアクセスロジックをビジネスロジックから分離する', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'リポジトリパターンの主な目的%'), 'UIコンポーネントを管理する', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'リポジトリパターンの主な目的%'), 'ルーティングを処理する', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'リポジトリパターンの主な目的%'), 'キャッシュを管理する', false, 4);

    -- DB問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (db_id, 'SQLで、重複を除いた値を取得するキーワードはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLで、重複を除いた値%'), 'DISTINCT', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLで、重複を除いた値%'), 'UNIQUE', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLで、重複を除いた値%'), 'GROUP BY', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLで、重複を除いた値%'), 'HAVING', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (db_id, 'データベースのACID特性のうち、「原子性」を表すのはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'データベースのACID特性のうち%'), 'Atomicity', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'データベースのACID特性のうち%'), 'Consistency', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'データベースのACID特性のうち%'), 'Isolation', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'データベースのACID特性のうち%'), 'Durability', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (db_id, 'PostgreSQLで、主キーを設定する制約はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'PostgreSQLで、主キーを設定%'), 'PRIMARY KEY', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'PostgreSQLで、主キーを設定%'), 'FOREIGN KEY', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'PostgreSQLで、主キーを設定%'), 'UNIQUE', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'PostgreSQLで、主キーを設定%'), 'NOT NULL', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (db_id, 'SQLインジェクション攻撃を防ぐために推奨される方法はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLインジェクション攻撃を防ぐ%'), 'プリペアドステートメントを使用する', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLインジェクション攻撃を防ぐ%'), '文字列連結でクエリを作成する', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLインジェクション攻撃を防ぐ%'), 'ユーザー入力をそのまま使用する', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'SQLインジェクション攻撃を防ぐ%'), 'エラーメッセージを詳細に表示する', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (db_id, 'NoSQLデータベースの特徴として正しいものはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'NoSQLデータベースの特徴%'), 'スキーマレスで柔軟なデータ構造', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'NoSQLデータベースの特徴%'), '厳密なテーブル構造が必須', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'NoSQLデータベースの特徴%'), 'JOINが得意', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'NoSQLデータベースの特徴%'), 'SQLのみで操作可能', false, 4);

    -- インフラ（AWS）問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (aws_id, 'AWS EC2インスタンスを停止した場合、課金されるものはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS EC2インスタンスを停止%'), 'EBSボリューム', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS EC2インスタンスを停止%'), 'インスタンス時間', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS EC2インスタンスを停止%'), 'データ転送', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS EC2インスタンスを停止%'), 'CPU使用率', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (aws_id, 'AWS S3のストレージクラスのうち、最も低コストなのはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS S3のストレージクラス%'), 'S3 Glacier Deep Archive', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS S3のストレージクラス%'), 'S3 Standard', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS S3のストレージクラス%'), 'S3 Intelligent-Tiering', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS S3のストレージクラス%'), 'S3 One Zone-IA', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (aws_id, 'AWS RDSで、データベースの自動バックアップを有効にするために設定する項目はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS RDSで、データベースの自動%'), 'Backup Retention Period', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS RDSで、データベースの自動%'), 'Multi-AZ', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS RDSで、データベースの自動%'), 'Read Replica', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS RDSで、データベースの自動%'), 'Instance Type', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (aws_id, 'AWS Lambdaの課金対象となるのはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS Lambdaの課金対象%'), '実行時間とメモリ使用量', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS Lambdaの課金対象%'), 'コード行数', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS Lambdaの課金対象%'), 'デプロイ回数', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS Lambdaの課金対象%'), '関数の数', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (aws_id, 'AWS VPCで、インターネットへの接続を提供するコンポーネントはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS VPCで、インターネットへの接続%'), 'Internet Gateway', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS VPCで、インターネットへの接続%'), 'NAT Instance', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS VPCで、インターネットへの接続%'), 'VPC Peering', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'AWS VPCで、インターネットへの接続%'), 'Security Group', false, 4);

    -- コンテナ問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (container_id, 'Dockerコンテナを起動するコマンドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナを起動するコマンド%'), 'docker run', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナを起動するコマンド%'), 'docker start', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナを起動するコマンド%'), 'docker create', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナを起動するコマンド%'), 'docker exec', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (container_id, 'Docker Composeファイルのデフォルトのファイル名はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Docker Composeファイルのデフォルト%'), 'docker-compose.yml', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Docker Composeファイルのデフォルト%'), 'Dockerfile', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Docker Composeファイルのデフォルト%'), 'compose.yaml', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Docker Composeファイルのデフォルト%'), 'docker.yml', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (container_id, 'Dockerイメージのレイヤーをキャッシュして、ビルド時間を短縮するための最適な方法は？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerイメージのレイヤーをキャッシュ%'), '変更頻度の低いコマンドをDockerfileの上部に配置する', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerイメージのレイヤーをキャッシュ%'), '全てのコマンドを一つのRUNにまとめる', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerイメージのレイヤーをキャッシュ%'), '--no-cacheオプションを使用する', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerイメージのレイヤーをキャッシュ%'), 'Dockerfileを毎回削除して作り直す', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (container_id, 'Kubernetesで、コンテナの最小デプロイ単位は何ですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Kubernetesで、コンテナの最小デプロイ%'), 'Pod', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Kubernetesで、コンテナの最小デプロイ%'), 'Container', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Kubernetesで、コンテナの最小デプロイ%'), 'Node', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Kubernetesで、コンテナの最小デプロイ%'), 'Service', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (container_id, 'Dockerコンテナ内で実行中のプロセスを確認するコマンドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナ内で実行中のプロセス%'), 'docker exec <container> ps aux', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナ内で実行中のプロセス%'), 'docker ps', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナ内で実行中のプロセス%'), 'docker logs', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Dockerコンテナ内で実行中のプロセス%'), 'docker inspect', false, 4);

    -- Git操作問題
    -- Question 1
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (git_id, 'Gitで、変更をステージングエリアに追加するコマンドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、変更をステージング%'), 'git add', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、変更をステージング%'), 'git commit', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、変更をステージング%'), 'git push', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、変更をステージング%'), 'git stage', false, 4);

    -- Question 2
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (git_id, 'Gitで、ブランチをマージする際に、マージコミットを作らずに履歴を一直線にする方法はどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、ブランチをマージする際に%'), 'git rebase', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、ブランチをマージする際に%'), 'git merge', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、ブランチをマージする際に%'), 'git pull', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、ブランチをマージする際に%'), 'git cherry-pick', false, 4);

    -- Question 3
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (git_id, 'Gitで、直前のコミットメッセージを修正するコマンドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、直前のコミットメッセージを修正%'), 'git commit --amend', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、直前のコミットメッセージを修正%'), 'git revert', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、直前のコミットメッセージを修正%'), 'git reset', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、直前のコミットメッセージを修正%'), 'git edit', false, 4);

    -- Question 4
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (git_id, 'GitHubでプルリクエストを作成する主な目的は何ですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'GitHubでプルリクエストを作成%'), 'コードレビューとマージの提案', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'GitHubでプルリクエストを作成%'), 'リポジトリを削除する', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'GitHubでプルリクエストを作成%'), 'Issueを作成する', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'GitHubでプルリクエストを作成%'), 'ブランチを削除する', false, 4);

    -- Question 5
    INSERT INTO questions (category_id, question_text, is_active) VALUES
    (git_id, 'Gitで、特定のコミットの変更内容を現在のブランチに適用するコマンドはどれですか？', true);
    INSERT INTO question_options (question_id, option_text, is_correct, option_order) VALUES
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、特定のコミットの変更内容を現在%'), 'git cherry-pick', true, 1),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、特定のコミットの変更内容を現在%'), 'git merge', false, 2),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、特定のコミットの変更内容を現在%'), 'git rebase', false, 3),
    ((SELECT id FROM questions WHERE question_text LIKE 'Gitで、特定のコミットの変更内容を現在%'), 'git apply', false, 4);

END $$;
