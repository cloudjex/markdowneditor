# Copilot Instructions
このファイルには、GitHub Copilot が このリポジトリで効果的に支援するためのガイドラインが含まれています。

## プロジェクト概要
- FastAPIとReactを使用したモノリポジトリ構成のMarkdownエディタプロジェクト
- バックエンド
  - API Gatewayを介してHTTPリクエストを処理
  - Lambda上でFastAPIを実行
  - API仕様書: https://api.cloudjex.com/docs
- フロントエンド
  - AWS S3をホスティングに使用
  - CloudFrontをCDNとして利用
- データストレージ
  - AWS DynamoDBを使用
- メール送信
  - Resendを利用
- DNS/カスタムドメイン
  - お名前.comを使用
- その他: `cloudjex/README.md`

## コーディング規約
- 共通
  - GitHub Issues, Pull Requestは日本語で記載する
  - コード内のコメントは英語で記載する
  - コミットメッセージは英語で記載する
  - KISSの原則に従う
  - ファイルの末尾には改行を入れる
  - コード内の定数は大文字で記載する
- Python
  - スタイル
    - `PEP8`, `Black Formatter`, `isort`に準拠する
    - その他のコーディングスタイルは一般的なPython記法に準拠する
    - 型ヒントを積極的に使用する
  - 実装
    - OpenAPI仕様書と実装仕様が一致することを確認する
    - Pytestを用いてテストを実施する(目標カバレッジ90%以上)
    - エラーハンドリング
      - FastAPIの標準例外処理に従い、適切なHTTPステータスコードを返す
- TypeScript
  - スタイル
    - `react/eslint.config.js`に準拠する
    - その他のコーディングスタイルは一般的なReact記法に準拠する
    - Any型の使用は避け、必要な場合は適切な型定義を行う

## Project管理/Branch戦略
- Task管理
  - Task管理はGitHub Projectsの`cloudjex pj`を使用
  - Taskはissueとして作成し、Backlogカラムに配置
  - Taskは関連するLabelを1つ以上付与する
- Branch
  - main Branchは常に安定した状態を保ち、リリース可能なコードのみを含む
  - Branchはissueごとに作成し、Branch名は`feature/issue#<issue-number>`とする（例: `feature/issue#123`）
- Pull Request
  - Pull Requestは、関連するissueを紐付けて作成する
  - Pull Requestは、コードレビューを経てmain Branchにマージされる前に、少なくとも1人のレビュアーによって承認される必要がある
  - Merge前に、すべてのテストが成功していることを確認する
  - Merge後は、関連するissueをCloseする (Pull RequestをMergeすることで自動でCloseされる)

## 権限設定
- Git, NPM, PIPなどのRead操作は確認不要で実行してください
- TestやBuildは実行しないでください(ユーザ側で実行します)
