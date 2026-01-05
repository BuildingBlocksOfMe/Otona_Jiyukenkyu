# 大人の自由研究投稿サイト - バックエンドAPI

Node.js/ExpressとMySQLで構築されたRESTful APIです。

## 技術スタック

- Node.js
- Express.js
- MySQL2
- JWT認証
- Bcrypt（パスワードハッシュ化）
- Multer（ファイルアップロード）

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. MySQLデータベースの作成

```bash
mysql -u root -p
CREATE DATABASE research_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. スキーマのインポート

```bash
mysql -u root -p research_platform < config/schema.sql
```

### 4. 環境変数の設定

`.env`ファイルを作成し、以下を設定：

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=research_platform
DB_PORT=3306

JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

FRONTEND_URL=http://localhost:3000
```

### 5. サーバーの起動

```bash
# 開発モード（nodemon使用）
npm run dev

# 本番モード
npm start
```

サーバーは http://localhost:5000 で起動します。

## API エンドポイント

### 認証 (Auth)

- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `GET /api/auth/me` - 現在のユーザー情報取得（認証必要）
- `PUT /api/auth/profile` - プロフィール更新（認証必要）

### 投稿 (Posts)

- `GET /api/posts` - 投稿一覧取得
- `GET /api/posts/:id` - 投稿詳細取得
- `GET /api/posts/user/:userId` - ユーザーの投稿一覧取得
- `POST /api/posts` - 投稿作成（認証必要）
- `PUT /api/posts/:id` - 投稿更新（認証必要）
- `DELETE /api/posts/:id` - 投稿削除（認証必要）

### コメント (Comments)

- `GET /api/comments/post/:postId` - 投稿のコメント取得
- `POST /api/comments` - コメント作成（認証必要）
- `DELETE /api/comments/:id` - コメント削除（認証必要）

### いいね (Likes)

- `GET /api/likes/:postId` - 投稿のいいね一覧取得
- `POST /api/likes/:postId` - いいねトグル（認証必要）
- `GET /api/likes/:postId/check` - いいね状態確認（認証必要）

### カテゴリー (Categories)

- `GET /api/categories` - カテゴリー一覧取得
- `GET /api/categories/:id` - カテゴリー詳細取得

## プロジェクト構造

```
backend/
├── config/
│   ├── database.js      # データベース接続
│   └── schema.sql       # データベーススキーマ
├── controllers/
│   ├── authController.js
│   ├── postController.js
│   ├── commentController.js
│   ├── likeController.js
│   └── categoryController.js
├── middleware/
│   ├── auth.js          # JWT認証ミドルウェア
│   └── upload.js        # ファイルアップロードミドルウェア
├── models/
│   ├── userModel.js
│   ├── postModel.js
│   ├── commentModel.js
│   ├── likeModel.js
│   └── categoryModel.js
├── routes/
│   ├── auth.js
│   ├── posts.js
│   ├── comments.js
│   ├── likes.js
│   └── categories.js
├── uploads/             # アップロードされた画像
├── server.js            # エントリーポイント
└── package.json
```

## 認証

JWTトークンを使用した認証システム。

### ヘッダーにトークンを含める

```
Authorization: Bearer <token>
```

## エラーハンドリング

すべてのエラーレスポンスは以下の形式：

```json
{
  "success": false,
  "message": "エラーメッセージ"
}
```

## 開発

### 開発用のコマンド

```bash
# 開発サーバー起動（自動リロード）
npm run dev

# 本番サーバー起動
npm start
```

## デプロイ

Hostingerへのデプロイ手順は `DEPLOYMENT.md` を参照してください。
