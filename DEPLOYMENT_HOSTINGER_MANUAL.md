# Hostinger 手動デプロイガイド

Hostingerの自動フレームワーク検出でエラーが出る場合の手動デプロイ方法です。

## 方法1: cPanelからの手動セットアップ（推奨）

### 1. ファイルのアップロード

#### バックエンドのアップロード

1. **File Manager**を開く（cPanel）
2. `public_html`配下に`api`フォルダを作成
3. 以下のファイルをアップロード：
   ```
   public_html/api/
   ├── config/
   ├── controllers/
   ├── middleware/
   ├── models/
   ├── routes/
   ├── uploads/
   ├── server.js
   ├── package.json
   └── .env
   ```

#### フロントエンドのビルドとアップロード

**ローカルで実行：**
```bash
cd frontend
npm run build
```

**アップロード：**
`build`フォルダの中身を`public_html`に直接アップロード

### 2. SSH経由でのセットアップ

#### SSHでHostingerに接続

```bash
ssh u123456789@your-domain.com
```

#### Node.jsのバージョン確認と設定

```bash
# 利用可能なNode.jsバージョンを確認
ls /opt/alt/

# Node.js 18を使用（存在する場合）
export PATH=/opt/alt/nodejs18/bin:$PATH

# 確認
node -v
npm -v
```

#### バックエンドのセットアップ

```bash
cd public_html/api

# 依存関係のインストール
npm install --production

# テスト起動（Ctrl+Cで停止）
node server.js
```

### 3. Node.jsアプリケーションの永続化

#### オプション1: PM2を使用（推奨）

```bash
# PM2のインストール
npm install -g pm2

# アプリケーションの起動
cd public_html/api
pm2 start server.js --name research-api

# 自動起動の設定
pm2 startup
pm2 save

# 状態確認
pm2 list
pm2 logs research-api
```

#### オプション2: nodemonを使用

```bash
npm install -g nodemon
cd public_html/api
nohup nodemon server.js > output.log 2>&1 &
```

#### オプション3: Hostingerのアプリケーションマネージャーを使用

cPanelの「Setup Node.js App」で以下を設定：

- **Application root**: `public_html/api`
- **Application URL**: `api`（または`api.yourdomain.com`）
- **Application startup file**: `server.js`
- **Passenger log file**: 有効にする

### 4. Apacheの.htaccess設定

`public_html/.htaccess`を作成：

```apache
# Node.js APIへのプロキシ設定
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # APIリクエストをNode.jsアプリケーションにプロキシ
  RewriteCond %{REQUEST_URI} ^/api/(.*)$
  RewriteRule ^api/(.*)$ http://localhost:5000/$1 [P,L]
  
  # React Router用 - 既存のファイル・ディレクトリ以外
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_URI} !^/api/
  RewriteRule . /index.html [L]
</IfModule>

# CORS設定
<IfModule mod_headers.c>
  Header set Access-Control-Allow-Origin "*"
  Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
  Header set Access-Control-Allow-Headers "Content-Type, Authorization"
</IfModule>
```

**注意**: プロキシが動作しない場合、Hostingerサポートに`mod_proxy`の有効化を依頼してください。

### 5. 環境変数の設定

`public_html/api/.env`ファイルを作成：

```env
PORT=5000
NODE_ENV=production

DB_HOST=localhost
DB_USER=your_hostinger_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_PORT=3306

JWT_SECRET=your_production_secret_key_change_this
JWT_EXPIRE=7d

MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

FRONTEND_URL=https://yourdomain.com
```

### 6. uploadsフォルダのパーミッション

```bash
cd public_html/api
chmod 755 uploads
```

## 方法2: サブドメインを使用したデプロイ

より簡単な方法として、APIを別のサブドメインにデプロイすることもできます。

### 1. サブドメインの作成

cPanelで`api.yourdomain.com`というサブドメインを作成

### 2. ファイルのアップロード

サブドメインのルートディレクトリにバックエンドファイルをアップロード

### 3. Node.jsアプリケーションの設定

cPanelの「Setup Node.js App」で：
- **Application root**: サブドメインのパス
- **Application URL**: `api.yourdomain.com`
- **Application startup file**: `server.js`

### 4. フロントエンドの環境変数更新

ローカルで`.env.production`を作成：

```env
REACT_APP_API_URL=https://api.yourdomain.com/api
```

再ビルドして`public_html`にアップロード：

```bash
cd frontend
npm run build
# buildフォルダの中身をpublic_htmlにアップロード
```

## トラブルシューティング

### Node.jsアプリケーションが起動しない

```bash
# ログを確認
cd public_html/api
cat output.log

# PM2を使用している場合
pm2 logs research-api
```

### データベース接続エラー

```bash
# MySQLに接続できるか確認
mysql -h localhost -u your_user -p your_database
```

### ポートが使用できない

Hostingerでは通常、ポート3000〜9000が使用可能です。
`.env`の`PORT`を変更してみてください：

```env
PORT=3001
```

### mod_proxyが利用できない場合

Hostingerサポートに連絡して有効化を依頼するか、方法2のサブドメイン方式を使用してください。

## 動作確認

### APIの確認

```bash
curl https://yourdomain.com/api
# または
curl https://api.yourdomain.com/api
```

期待されるレスポンス：
```json
{
  "message": "大人の自由研究投稿サイト API",
  "version": "1.0.0",
  "status": "running"
}
```

### フロントエンドの確認

ブラウザで`https://yourdomain.com`にアクセス

## 推奨構成

個人的には**方法2（サブドメイン方式）**が最もシンプルで確実です：

1. メインドメイン：Reactアプリ
2. `api.yourdomain.com`：Node.js API

この構成なら、Hostingerの自動検出の問題を回避でき、管理も簡単です。

## サポート

問題が解決しない場合：

1. Hostingerのライブチャットサポートに問い合わせ
2. 「Node.js Express アプリケーションをデプロイしたい」と伝える
3. このガイドを参照していることを伝える

Hostingerのサポートは通常24時間対応で、日本語でも対応可能です。
