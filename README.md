# 大人の自由研究投稿サイト

大人向けの自由研究・プロジェクトを投稿・共有できるプラットフォームです。

## 技術スタック

- **フロントエンド**: React 18, React Router v6, Axios
- **バックエンド**: Node.js, Express.js
- **データベース**: MySQL
- **認証**: JWT (JSON Web Token)

## プロジェクト構成

```
├── frontend/          # Reactアプリケーション
│   ├── public/
│   ├── src/
│   └── package.json
│
└── backend/           # Express API
    ├── config/
    ├── middleware/
    ├── routes/
    ├── controllers/
    ├── models/
    ├── uploads/
    ├── server.js
    └── package.json
```

## セットアップ

### 1. 依存関係のインストール

```bash
# バックエンド
cd backend
npm install

# フロントエンド
cd frontend
npm install
```

### 2. 環境変数の設定

`backend/.env.example` を `backend/.env` にコピーして、必要な情報を入力してください。

```bash
cd backend
cp .env.example .env
```

### 3. データベースのセットアップ

MySQLデータベースを作成し、`backend/config/schema.sql` を実行してテーブルを作成してください。

```bash
mysql -u your_user -p < backend/config/schema.sql
```

### 4. アプリケーションの起動

```bash
# バックエンド（開発モード）
cd backend
npm run dev

# フロントエンド
cd frontend
npm start
```

- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:5000

## 機能

- ユーザー登録・ログイン
- 研究投稿の作成・編集・削除
- 画像アップロード
- コメント機能
- いいね機能
- カテゴリー別表示
- タグによる検索・フィルター
- ユーザープロフィール

## 開発の開始

### バックエンド

```bash
cd backend
npm install
npm run dev
```

### フロントエンド

```bash
cd frontend
npm install
npm start
```

## Hostingerへのデプロイ

デプロイ手順については `DEPLOYMENT.md` を参照してください。

## プロジェクト構造の詳細

### バックエンド

- **config/**: データベース設定とスキーマ
- **controllers/**: ビジネスロジック
- **middleware/**: 認証、ファイルアップロード等のミドルウェア
- **models/**: データベースモデル
- **routes/**: APIルート定義
- **uploads/**: アップロードされた画像の保存場所

### フロントエンド

- **src/components/**: 再利用可能なUIコンポーネント
- **src/pages/**: ページコンポーネント
- **src/services/**: APIクライアント
- **src/context/**: React Context（認証など）

## ライセンス

ISC
