# cloudjex (MarkdownEditor)

## CICD Status
- [![Deploy Workflow](https://github.com/katagiri1999/cloudjex/actions/workflows/deploy.yaml/badge.svg)](https://github.com/katagiri1999/cloudjex/actions/workflows/deploy.yaml)
- [![Test Workflow](https://github.com/katagiri1999/cloudjex/actions/workflows/test-and-build.yaml/badge.svg)](https://github.com/katagiri1999/cloudjex/actions/workflows/test-and-build.yaml)

## Summary
- markdown管理アプリ用のPublicRepository
- Frontend/Backend共にServerless Architectureを使用
- App URL: https://www.cloudjex.com
- OpenAPI: https://api.cloudjex.com/docs

## System Overview
以下のFramework/技術要素を使用

| Framework/技術要素 | 言語       | 用途     |
| ------------------ | ---------- | -------- |
| FastApi            | Python     | Backend  |
| React              | TypeScript | Frontend |
| GithubActions      | yaml       | CICD     |
| Terraform          | tf         | CICD     |

以下のサービスを使用

| サービス       | 用途               |
| -------------- | ------------------ |
| AWS Lambda     | FastApi実行環境    |
| AWS ApiGateway | FastApi配信        |
| AWS DynamoDB   | DB                 |
| AWS S3         | React格納/配信     |
| AWS CloudFront | React配信          |
| Resend         | SMTP               |
| お名前.com     | DNS, Custom Domain |

## Table Design
NoSQL(ドキュメント指向DB)を使用し、Itemは単一テーブルに格納
- 主キー: `PK`
- ソートキー: `SK`

### user item
| key               | type   | value           | description                                    |
| ----------------- | ------ | --------------- | ---------------------------------------------- |
| PK                | str    | `EMAIL#{email}` | PartitionKey                                   |
| SK                | str    | `USER`          | SortKey                                        |
| password          | str    |                 | hashed by bcrypt                               |
| groups            | array  |                 | array of group ids                             |
| options           | object |                 |                                                |
| ├ enabled         | bool   |                 |                                                |
| ├ otp             | str    |                 | only inactive user has this value              |
| ├ auth_failures   | int    |                 | consecutive sign-in or sign-up verification failures; reset on success |
| └ locked_until    | int    |                 | UNIX time until which sign-in is locked        |
| last_updated      | int    |                 | UNIX time of the last write                    |

### user group
| key         | type  | value                 | description           |
| ----------- | ----- | --------------------- | --------------------- |
| PK          | str   | `GROUP_ID#{group_id}` | PartitionKey          |
| SK          | str   | `USER_GROUP`          | SortKey               |
| group_name  | str   |                       |                       |
| users       | array |                       | array of user objects |
| ├ [i].email | str   |                       | email                 |
| └ [i].role  | str   |                       | `admin` or `member`   |
| last_updated | int  |                       | UNIX time of the last write |

### node item
| key          | type  | value                 | description  |
| ------------ | ----- | --------------------- | ------------ |
| PK           | str   | `GROUP_ID#{group_id}` | PartitionKey |
| SK           | str   | `NODE#{node_id}`      | SortKey      |
| label        | str   |                       |              |
| text         | str   |                       |              |
| children_ids | array | children node ids     |              |
| last_updated | int   |                       | UNIX time of the last write |

## For Developer
FastAPI
```sh
# prepare FastAPI environment
cd ./fastapi
pip install -r requirements.txt

# start FastAPI local server
uvicorn app:app --reload

# format FastAPI code
pip install black isort
black .; isort .
```

React
```sh
# prepare React environment
cd ./react
npm i

# start React local server
npm run dev

# format React code
npm run lint
```
