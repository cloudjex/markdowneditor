import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import { Box, Container, Divider, Link, Paper, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

import Header from "@/components/header";


const CHANGES = [
  { date: "2027-01-01", text: "アカウント設定ページを追加" },
  { date: "2027-01-01", text: "新規User Groupのルートページ名を改善" },
  { date: "2027-01-01", text: "ページツリーの一括展開・折り畳みに対応" },
  { date: "2027-01-01", text: "Markdownプレビューの表示と機能を改善" },
  { date: "2027-01-01", text: "アカウント・User Group削除時の確認を追加" },
  { date: "2026-12-31", text: "サインイン失敗時のアカウントロックと認証コードの試行回数制限を追加" },
  { date: "2026-12-31", text: "Markdownエディタ画面のUIを改善" },
  { date: "2026-12-31", text: "プレビューをエディタと同じページ内で表示" },
  { date: "2026-12-29", text: "パスワード変更・アカウント削除機能を追加" },
  { date: "2026-12-29", text: "User Group作成画面を追加" },
] as const;

const CHANGE_DATES = [...new Set(CHANGES.map((change) => change.date))];

const STEPS = [
  "新規登録でメールアドレスとパスワードを入力し、届いた認証コードで登録を完了します。",
  "サインイン後、User Groupを選択するか、新しいUser Groupを作成します。",
  "Explorerからページを選択・追加し、Markdownを編集します。",
  "「プレビュー」で表示を確認し、「保存」またはCtrl+S（Macでは⌘+S）で保存します。",
  "プロフィールメニューの「アカウント設定」で、パスワード変更や削除操作ができます。",
] as const;

const CONTENTS = [
  { id: "overview", label: "アプリの概要" },
  { id: "usage", label: "使い方" },
  { id: "changes", label: "変更履歴" },
  { id: "technology", label: "技術構成" },
] as const;

const TECHNOLOGIES = [
  {
    title: "フロントエンド",
    description: "ReactとTypeScriptで構築し、Viteでビルドしています。画面にはMaterial UI、状態管理にはZustandを使用しています。",
  },
  {
    title: "Markdown編集・プレビュー",
    description: "EasyMDEでMarkdownを編集し、react-markdownとremark・rehypeのプラグインでプレビューを表示します。",
  },
  {
    title: "配信",
    description: "フロントエンドをAmazon S3に配置し、Amazon CloudFrontを通してHTTPSで配信しています。",
  },
  {
    title: "バックエンド",
    description: "PythonのFastAPIでAPIを実装し、Mangumを使ってAWS Lambda上で実行しています。API GatewayがHTTPリクエストを受け付けます。",
  },
  {
    title: "データベース",
    description: "Amazon DynamoDBにユーザー、User Group、ページを保存しています。",
  },
  {
    title: "メール",
    description: "Resendを利用して、アカウント登録時の認証コードなどをメールで送信しています。",
  },
  {
    title: "インフラ・CI/CD",
    description: "TerraformでAWSリソースを管理し、GitHub Actionsでテスト・ビルド・デプロイを実行しています。",
  },
] as const;

const SECTION_SX = {
  p: { xs: 2.5, sm: 4 },
  borderRadius: 3,
  borderColor: "divider",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
} as const;

function SectionHeading(props: { id: string, title: string, icon: ReactNode }) {
  return (
    <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
      <Box
        aria-hidden="true"
        sx={{
          display: "flex",
          p: 1,
          borderRadius: 2,
          color: "primary.main",
          bgcolor: "#edf4ff",
        }}
      >
        {props.icon}
      </Box>
      <Typography component="h2" id={props.id} variant="h5" sx={{ fontWeight: 700 }}>
        {props.title}
      </Typography>
    </Box>
  );
}

function InformationPage() {
  return (
    <>
      <title>Information | cloudjex.com</title>
      <Header showInformation={false} />
      <Box
        component="main"
        sx={{
          py: { xs: 3, sm: 5 },
          background: "linear-gradient(180deg, #edf4ff 0, #f8fafc 320px)",
          minHeight: "100vh",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: { xs: 3, sm: 4 } }}>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700, letterSpacing: -0.5 }}>
              Information
            </Typography>
          </Box>
          <Box sx={{ display: { md: "grid" }, gridTemplateColumns: "200px minmax(0, 1fr)", gap: 3, alignItems: "start" }}>
            <Paper
              component="nav"
              aria-label="ページ内目次"
              variant="outlined"
              sx={{ ...SECTION_SX, p: 2, mb: { xs: 2, md: 0 }, position: { md: "sticky" }, top: { md: 16 } }}
            >
              <Typography component="h2" variant="subtitle2" sx={{ px: 1, mb: 1, fontWeight: 700 }}>目次</Typography>
              <Stack direction={{ xs: "row", md: "column" }} spacing={0.5} useFlexGap flexWrap="wrap">
                {CONTENTS.map((item) => (
                  <Link
                    key={item.id}
                    href={`#${item.id}`}
                    underline="none"
                    sx={{
                      px: 1,
                      py: 0.75,
                      borderRadius: 1.5,
                      color: "text.secondary",
                      "&:hover": { color: "primary.main", backgroundColor: "#edf4ff" },
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </Stack>
            </Paper>
            <Stack spacing={2}>
              <Paper component="section" variant="outlined" sx={SECTION_SX}>
                <SectionHeading id="overview" title="アプリの概要" icon={<InfoOutlinedIcon />} />
                <Typography sx={{ lineHeight: 1.9 }}>
                  cloudjexは、Markdownでページを編集・管理できるWebアプリです。
                  ページを階層構造で整理し、User Groupごとに管理できます。
                </Typography>
                <Typography sx={{ mt: 1.5, lineHeight: 1.9 }}>
                  ソースコードやIssueを
                  <Link href="https://github.com/katagiri1999/cloudjex" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </Link>
                  で公開しています。
                </Typography>
              </Paper>

              <Paper component="section" variant="outlined" sx={SECTION_SX}>
                <SectionHeading id="usage" title="使い方" icon={<MenuBookOutlinedIcon />} />
                <Stack component="ol" role="list" spacing={2} sx={{ p: 0, m: 0, listStyle: "none" }}>
                  {STEPS.map((step, index) => (
                    <Box component="li" key={step} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                      <Box
                        aria-hidden="true"
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 28,
                          height: 28,
                          flexShrink: 0,
                          borderRadius: "50%",
                          bgcolor: "#edf4ff",
                          color: "primary.main",
                          fontWeight: 700,
                          fontSize: "0.875rem",
                        }}
                      >
                        {index + 1}
                      </Box>
                      <Typography sx={{ lineHeight: 1.75 }}>{step}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              <Paper component="section" variant="outlined" sx={SECTION_SX}>
                <SectionHeading id="changes" title="変更履歴" icon={<HistoryOutlinedIcon />} />
                <Box
                  component="ol"
                  role="list"
                  sx={{ listStyle: "none", m: 0, ml: 1, pl: 3, borderLeft: "2px solid", borderColor: "#d8e6fa" }}
                >
                  {CHANGE_DATES.map((date) => (
                    <Box
                      component="li"
                      key={date}
                      sx={{
                        position: "relative",
                        pb: 3,
                        "&:last-child": { pb: 0 },
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          top: 6,
                          left: -31,
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          bgcolor: "primary.main",
                          boxShadow: "0 0 0 4px #fff",
                        },
                      }}
                    >
                      <Typography component="div" color="primary" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                        <time dateTime={date}>{date}</time>
                      </Typography>
                      <Paper variant="outlined" sx={{ mt: 1, px: 2, borderRadius: 2, bgcolor: "#f8fafc" }}>
                        <Stack divider={<Divider flexItem />}>
                          {CHANGES.filter((change) => change.date === date).map((change) => (
                            <Typography key={change.text} sx={{ py: 1.25, lineHeight: 1.7 }}>
                              {change.text}
                            </Typography>
                          ))}
                        </Stack>
                      </Paper>
                    </Box>
                  ))}
                </Box>
              </Paper>

              <Paper component="section" variant="outlined" sx={SECTION_SX}>
                <SectionHeading id="technology" title="技術構成" icon={<AccountTreeOutlinedIcon />} />
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 1.5 }}>
                  {TECHNOLOGIES.map((technology) => (
                    <Box key={technology.title} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                      <Typography component="h3" variant="subtitle1" sx={{ mb: 0.5, fontWeight: 700 }}>
                        {technology.title}
                      </Typography>
                      <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>{technology.description}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Stack>
          </Box>
        </Container>
      </Box>
    </>
  );
}

export default InformationPage;
