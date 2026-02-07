# Levelly - 自己レベル管理アプリ

AIがあなたの実績、スキル、知識、価値観を分析し、客観的なレベル評価と成長ロードマップを提供するアプリです。

## 機能

- 🔐 **ユーザー認証** - Supabase Authによる安全なログイン/サインアップ
- 📝 **自己アセスメント** - 10個の質問に回答して自己分析
- 🤖 **AI分析** - Cerebras AIが回答を解析しマルチ次元評価
- 📊 **レベル可視化** - 1-100のスコアで総合レベルを表示
- 📈 **成長予測** - 1ヶ月・1年後の成長見込みを予測
- 💡 **アクション提案** - 成長のための具体的なアドバイス
- 📱 **レスポンシブUI** - モバイル/デスクトップ対応

## 技術スタック

- Next.js 14 + TypeScript
- shadcn/ui + Tailwind CSS
- Supabase (Auth + Database)
- Cerebras AI API

## セットアップ

```bash
npm install
```

環境変数 `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://ywzopvbbqewwiwbmdwuj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3em9wdmJicWV3d2l3Ym1kd3VqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyNzYwMDQsImV4cCI6MjA4NTg1MjAwNH0._x9VA0bMNYGjjCRu61nxNYNFbEtVVMwTJkp4FnrZq7U
CEREBRAS_API_KEY=csk-2d9cd3rrhk2xmw8h4tj8d62k9ce6c989c56my2hx8yk48mcv
```

## 開発サーバー起動

```bash
npm run dev
```

http://localhost:3000 でアクセス

## Supabase スキーマ

`supabase/schema.sql` にテーブル定義とRLSポリシーを含む

## デプロイ

Vercelへデプロイ:
```bash
vercel --prod
```

## ライセンス

MIT
