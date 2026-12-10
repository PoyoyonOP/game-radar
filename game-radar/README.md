# GAME RADAR

PCゲームニュースをRSSから集める、日本語のダークテーマWebアプリのMVPです。

## できること
- PC Gamer / Rock Paper Shotgun / Steam News のRSSを取得
- 記事タイトル・配信元・日時・概要を一覧表示
- キーワード検索と簡易カテゴリ分類
- ブラウザ側で5分ごとに再取得
- APIレスポンスは15分キャッシュ
- Vercel Cronで30分ごとにAPIを呼び出す設定

## 起動方法
Node.js 20以上を用意してから:

```bash
npm install
cp .env.example .env.local
npm run dev
```

http://localhost:3000 を開きます。

## デプロイ
GitHubにpushし、VercelでリポジトリをImportしてください。`vercel.json` のCron設定は対応プラン・デプロイ環境で有効になります。

## AI要約について
現状の `summary` はRSS本文から作る短い抜粋で、生成AIによる要約ではありません。
本番でAI要約を有効にするには、`app/api/news/route.ts` の `summaryFrom` をサーバー側AI API呼び出しに置き換え、`OPENAI_API_KEY` をVercelの環境変数に設定してください。APIキーをブラウザ側に置かないでください。

## 注意
- RSSのURL、配信条件、利用規約、更新頻度は各配信元の方針に従ってください。
- RSS提供元が停止・仕様変更した場合、そのソースの記事は取得できません。
- RSSフィードが提供する範囲でのみ記事を表示します。全文転載はせず、元記事へのリンクを表示します。
- 公開前にフィードの利用条件と各ソースのロゴ・画像の利用権を確認してください。
