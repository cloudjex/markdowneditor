import { Box, Container, Paper, Tab, Tabs, Typography } from "@mui/material";
import { useState } from "react";

import Signin from "@/components/auth/signin";
import Signup from "@/components/auth/signup";
import Header from "@/components/header/header";


function Auth() {
  const [tab, setTab] = useState(0);

  return (
    <>
      <title>ログイン | cloudjex.com</title>
      <Header />

      <Box
        component="main"
        sx={{
          minHeight: { xs: "calc(100vh - 56px)", sm: "calc(100vh - 64px)" },
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          py: { xs: 2, sm: 3 },
          background: "linear-gradient(135deg, #f7f9fc 0%, #edf3fa 100%)",
        }}
      >
        <Container maxWidth="xs">
          <Paper
            elevation={0}
            sx={{
              px: { xs: 3, sm: 4 },
              py: { xs: 2, sm: 3 },
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              boxShadow: "0 20px 50px rgba(15, 23, 42, 0.08)",
              "& .MuiFormControl-marginNormal": { mt: 1, mb: 0.5 },
              '& button[type="submit"]': { mt: 2 },
            }}
          >
            <Box sx={{ mb: 2, textAlign: "center" }}>
              <Typography component="h1" variant="h4" sx={{ fontWeight: 700, letterSpacing: -0.5 }}>
                Markdown Editor
              </Typography>
            </Box>

            <Tabs
              value={tab}
              onChange={(_, value: number) => setTab(value)}
              variant="fullWidth"
              aria-label="認証方法を選択"
              sx={{ mb: 1 }}
            >
              <Tab label="ログイン" id="auth-tab-0" aria-controls="auth-panel-0" />
              <Tab label="新規登録" id="auth-tab-1" aria-controls="auth-panel-1" />
            </Tabs>

            <Box
              role="tabpanel"
              id={`auth-panel-${tab}`}
              aria-labelledby={`auth-tab-${tab}`}
            >
              {tab === 0 ? <Signin /> : <Signup />}
            </Box>
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default Auth;
