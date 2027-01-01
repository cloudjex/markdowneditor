import { Box, Button, Container, Divider, Paper, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import Header from "@/components/header";
import ChangePasswordDialog from "@/features/account/change_password_dialog";
import DeleteAccountDialog from "@/features/account/delete_account_dialog";
import DeleteGroupDialog from "@/features/account/delete_group_dialog";
import { getActiveGroupId } from "@/features/account/id_token";
import { findNode } from "@/lib/tree";
import userStore from "@/store/user_store";


function AccountSettingsPage() {
  const { email, idToken, groups, tree } = userStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [dialogKind, setDialogKind] = useState<"closed" | "password" | "delete-group" | "delete-account">("closed");

  const activeGroupId = getActiveGroupId(idToken);
  const activeGroup = groups.find((group) => group.group_id === activeGroupId);
  const canDeleteActiveGroup = activeGroup?.users.some(
    (user) => user.email === email && user.role === "admin",
  ) ?? false;
  const state: unknown = location.state;
  const requestedNodeId = typeof state === "object" && state !== null && "returnNodeId" in state
    && typeof state.returnNodeId === "string" ? state.returnNodeId : "";
  const returnNodeId = findNode(tree, requestedNodeId) ? requestedNodeId : tree.node_id;

  if (!idToken || !email || !tree.node_id) {
    return <Navigate to="/" replace />;
  }

  function closeDialog() {
    setDialogKind("closed");
  }

  return (
    <>
      <title>アカウント設定 | cloudjex.com</title>
      <Header />
      <Box component="main" sx={{ py: { xs: 3, sm: 5 } }}>
        <Container maxWidth="sm">
          <Button onClick={() => navigate(`/node/${returnNodeId}`)} sx={{ mb: 2 }}>
            エディタに戻る
          </Button>
          <Typography component="h1" variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
            アカウント設定
          </Typography>
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
            <Stack spacing={3} divider={<Divider flexItem />}>
              <Box>
                <Typography component="h2" variant="h6">パスワード</Typography>
                <Button variant="outlined" sx={{ mt: 1 }} onClick={() => setDialogKind("password")}>
                  パスワードを変更
                </Button>
              </Box>
              {canDeleteActiveGroup && (
                <Box>
                  <Typography component="h2" variant="h6">User Group</Typography>
                  <Typography color="text.secondary">{activeGroup?.group_name}</Typography>
                  <Button color="error" variant="outlined" sx={{ mt: 1 }} onClick={() => setDialogKind("delete-group")}>
                    User Groupを削除
                  </Button>
                </Box>
              )}
              <Box>
                <Typography component="h2" variant="h6">アカウント</Typography>
                <Typography color="text.secondary">{email}</Typography>
                <Button color="error" variant="outlined" sx={{ mt: 1 }} onClick={() => setDialogKind("delete-account")}>
                  アカウントを削除
                </Button>
              </Box>
            </Stack>
          </Paper>
        </Container>
      </Box>

      <ChangePasswordDialog open={dialogKind === "password"} onClose={closeDialog} />
      <DeleteGroupDialog open={dialogKind === "delete-group"} group={activeGroup} onClose={closeDialog} />
      <DeleteAccountDialog open={dialogKind === "delete-account"} onClose={closeDialog} />
    </>
  );
}

export default AccountSettingsPage;
