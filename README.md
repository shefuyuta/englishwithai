# SpeakLab 🗣️ — AI英会話モバイルアプリ

Gemini 2.0 Flash を使ったAI英会話アプリ。React Native (Expo) 製。

## 必要環境

- Node.js 18以上
- Expo Go アプリ（iOS / Android）または実機ビルド
- Gemini API キー（無料）

## セットアップ

```bash
# 1. 依存パッケージをインストール
cd speaklab
npm install

# 2. 開発サーバー起動
npx expo start

# 3. Expo Go でQRコードをスキャン（実機）
#    または i でiOSシミュレーター、a でAndroidエミュレーター
```

## Gemini APIキーの取得（無料）

1. https://aistudio.google.com/app/apikey にアクセス
2. 「Create API Key」をクリック
3. 取得したキーをアプリの Settings タブに入力して保存

**無料枠**: 1日50リクエスト / 1分15リクエスト（個人利用で十分）

## 機能

| 機能 | 詳細 |
|------|------|
| 🎭 キャラクター | 6種（フレンドリー/厳格/ビジネス/カジュアル/学術/旅行） |
| 💬 トピック | フリートーク/ビジネス/旅行/IT/日常/ディベート |
| 🎙️ TTS | expo-speech（無料・ネイティブ） |
| 📊 フィードバック | 文法・語彙・発音スコアを日本語で表示 |
| 🔒 プライバシー | APIキーはローカル保存のみ |

## ビルド（実機インストール）

```bash
# EAS CLIをインストール
npm install -g eas-cli

# ローカルビルド（App Store不要）
eas build --platform ios --local
eas build --platform android --local
```

## プロジェクト構造

```
speaklab/
├── app/
│   ├── _layout.tsx      # タブナビゲーション
│   ├── index.tsx        # チャット画面
│   ├── feedback.tsx     # フィードバック画面
│   └── settings.tsx     # 設定画面
├── constants/
│   └── data.ts          # キャラクター・トピック定義
├── hooks/
│   └── useChat.ts       # 会話状態管理
└── utils/
    └── gemini.ts        # Gemini API呼び出し
```
