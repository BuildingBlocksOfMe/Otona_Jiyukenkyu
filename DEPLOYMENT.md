# Hostingerへのデプロイガイド

このドキュメントでは、大人の自由研究投稿サイトをHostingerにデプロイする手順を説明します。

## 前提条件

- Hostingerのホスティングアカウント（Node.js対応プラン）
- MySQLデータベースへのアクセス
- FTPまたはSSHアクセス

## 1. データベースのセットアップ

### 1.1 Hostinger cPanelでMySQLデータベースを作成

1. Hostinger cPanelにログイン
2. 「MySQL Databases」セクションに移動
3. 新しいデータベースを作成
   - データベース名: `research_platform`（または任意の名前）
4. データベースユーザーを作成し、パスワードを設定
5. ユーザーをデータベースに追加し、すべての権限を付与

### 1.2 データベーススキーマをインポート

1. cPanelの「phpMyAdmin」を開く
2. 作成したデータベースを選択
3. 「Import」タブをクリック
4. `backend/config/schema.sql`ファイルを選択してアップロード
5. 「Go」をクリックしてインポート

## 2. バックエンドのデプロイ

### 2.1 ファイルのアップロード

1. FTP/SFTP クライアント（FileZillaなど）でHostingerに接続
2. `backend`フォルダの内容を`public_html/api`（または任意のディレクトリ）にアップロード
3. 以下のファイル・フォルダをアップロード：
   - `config/`
   - `controllers/`
   - `middleware/`
   - `models/`
   - `routes/`
   - `uploads/` (空フォルダ)
   - `server.js`
   - `package.json`

### 2.2 環境変数の設定

Hostinger cPanelまたはSSH経由で`.env`ファイルを作成：

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database Configuration
DB_HOST=localhost
DB_USER=your_hostinger_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_to_random_string
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Frontend URL (CORSのため)
FRONTEND_URL=https://yourdomain.com
```

**重要**: `JWT_SECRET`は必ず変更してください！

### 2.3 依存関係のインストール

SSH経由でHostingerサーバーに接続し、バックエンドディレクトリで：

```bash
cd public_html/api
npm install --production
```

### 2.4 Node.jsアプリケーションの設定

Hostinger cPanelでNode.jsアプリケーションを設定：

1. 「Node.js」セクションに移動
2. 「Create Application」をクリック
3. 設定：
   - **Node.js version**: 18.x 以降を選択
   - **Application mode**: Production
   - **Application root**: `/public_html/api`
   - **Application URL**: `https://yourdomain.com/api`
   - **Application startup file**: `server.js`
4. 「Create」をクリック

### 2.5 uploadsフォルダのパーミッション設定

```bash
chmod 755 uploads
```

## 3. フロントエンドのデプロイ

### 3.1 プロダクションビルドの作成

ローカル環境で：

```bash
cd frontend

# 環境変数を設定（本番環境用）
echo "REACT_APP_API_URL=https://yourdomain.com/api" > .env.production

# ビルド
npm run build
```

### 3.2 ビルドファイルのアップロード

1. `frontend/build`フォルダの内容をすべてコピー
2. FTP/SFTPで`public_html`（またはドメインルート）にアップロード
3. 以下のファイル構造になるように：
   ```
   public_html/
   ├── api/              (バックエンド)
   ├── index.html        (React build)
   ├── static/           (React build)
   └── ...
   ```

### 3.3 .htaccessの設定

React Router用に`public_html/.htaccess`を作成：

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # APIリクエストは除外
  RewriteCond %{REQUEST_URI} !^/api/
  
  # 既存のファイル・ディレクトリは除外
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  
  # すべてをindex.htmlにリダイレクト
  RewriteRule . /index.html [L]
</IfModule>

# CORS設定（必要に応じて）
<IfModule mod_headers.c>
  Header set Access-Control-Allow-Origin "*"
</IfModule>
```

## 4. 動作確認

### 4.1 APIの確認

ブラウザで`https://yourdomain.com/api`にアクセスして、APIが動作しているか確認：

```json
{
  "message": "大人の自由研究投稿サイト API",
  "version": "1.0.0",
  "status": "running"
}
```

### 4.2 フロントエンドの確認

`https://yourdomain.com`にアクセスして、サイトが正常に表示されることを確認

### 4.3 機能テスト

- ユーザー登録
- ログイン
- 投稿作成
- 画像アップロード
- コメント投稿
- いいね機能

## 5. トラブルシューティング

### データベース接続エラー

- `.env`ファイルの DB 接続情報が正しいか確認
- Hostinger cPanelでデータベースユーザーの権限を確認

### ファイルアップロードエラー

- `uploads`フォルダのパーミッションが755になっているか確認
- `.env`の`MAX_FILE_SIZE`が適切か確認

### CORS エラー

- バックエンドの`.env`で`FRONTEND_URL`が正しく設定されているか確認
- Node.jsアプリケーションを再起動

### Node.jsアプリケーションが起動しない

- Hostinger cPanelのNode.jsセクションでログを確認
- `npm install`が正常に完了したか確認
- `server.js`のパスが正しいか確認

### React Routerのページでリロードすると404エラー

- `.htaccess`ファイルが正しく設定されているか確認
- mod_rewriteが有効になっているか確認

## 6. セキュリティ推奨事項

### 本番環境での必須設定

1. **JWT_SECRETの変更**: ランダムな文字列に変更
2. **データベースパスワード**: 強力なパスワードを使用
3. **HTTPSの有効化**: Hostingerで無料SSL証明書を設定
4. **定期的なバックアップ**: データベースとファイルの定期バックアップ

### 追加のセキュリティ対策

- レート制限の実装（express-rate-limit）
- ヘルメット（helmet.js）の追加
- ログ監視の設定
- 定期的な依存関係の更新

## 7. 更新手順

### コードの更新

1. ローカルで変更を加える
2. フロントエンドの場合：
   ```bash
   npm run build
   ```
   ビルドファイルをアップロード
3. バックエンドの場合：
   変更したファイルをアップロード
   Node.jsアプリケーションを再起動

### データベースの更新

1. 変更が必要な場合、マイグレーションSQLを作成
2. phpMyAdminで実行
3. または SSH経由で実行

## サポート

問題が発生した場合：

1. Hostingerのサポートに問い合わせ
2. エラーログを確認（cPanelのError Logs）
3. Node.jsアプリケーションのログを確認

## まとめ

このガイドに従うことで、大人の自由研究投稿サイトをHostingerに正常にデプロイできます。デプロイ後は必ず全機能をテストし、セキュリティ設定を確認してください。
