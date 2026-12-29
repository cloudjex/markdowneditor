import {
  Alert, Avatar, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Menu, MenuItem, Tooltip
} from "@mui/material";
import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import RequestHandler from "@/lib/request_handler";
import type { Group, Tree } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function getActiveGroupId(idToken: string): string | null {
  const encodedPayload = idToken.split(".")[1];
  if (!encodedPayload) {
    return null;
  }

  try {
    const base64Payload = encodedPayload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=");
    const binaryPayload = window.atob(base64Payload);
    const payloadBytes = Uint8Array.from(binaryPayload, (char) => char.charCodeAt(0));
    const claims: unknown = JSON.parse(new TextDecoder().decode(payloadBytes));

    if (
      typeof claims === "object" &&
      claims !== null &&
      "group_id" in claims &&
      typeof claims.group_id === "string"
    ) {
      return claims.group_id;
    }
  } catch (error) {
    console.error("failed to read active group from id token", error);
  }

  return null;
}

function Profile() {
  const navigate = useNavigate();
  const { email, idToken, groups, setGroups, setTree, resetUserState } = userStore();
  const { setLoading } = loadingState();
  const [isMenuOpen, setIsMenuOpen] = useState<null | HTMLElement>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteGroupError, setDeleteGroupError] = useState("");
  const [isDeleteUserDialogOpen, setIsDeleteUserDialogOpen] = useState(false);
  const [deleteUserError, setDeleteUserError] = useState("");

  const requests = new RequestHandler(idToken);
  const activeGroupId = getActiveGroupId(idToken);
  const activeGroup = groups.find((group) => group.group_id === activeGroupId);
  const canDeleteActiveGroup = activeGroup?.users.some(
    (user) => user.email === email && user.role === "admin",
  ) ?? false;

  async function clickReload() {
    setIsMenuOpen(null);
    setLoading(true);

    const res = await requests.get<Tree>(
      `/api/tree`,
    );

    setTree(res.body);
    setLoading(false);
    window.location.reload();
  };

  async function clickSignout() {
    setIsMenuOpen(null);
    setLoading(true);

    await requests.post(
      `/api/signout`,
    );

    setLoading(false);
    window.location.href = "/";
  };

  function clickDeleteGroup() {
    setIsMenuOpen(null);
    setDeleteGroupError("");
    setIsDeleteDialogOpen(true);
  }

  async function confirmDeleteGroup() {
    if (!activeGroup) {
      setDeleteGroupError("ログイン中のUser Groupが見つかりません。");
      return;
    }

    setIsDeleteDialogOpen(false);
    setLoading(true);

    let deleted = false;
    try {
      const res = await requests.delete<Group>(
        `/api/groups/${activeGroup.group_id}`,
      );

      if (res.status !== 200) {
        setDeleteGroupError("User Groupを削除できませんでした。もう一度お試しください。");
        setIsDeleteDialogOpen(true);
        return;
      }

      setGroups(groups.filter((group) => group.group_id !== activeGroup.group_id));
      deleted = true;
    } catch (error) {
      console.error("delete user group error", error);
      setDeleteGroupError("User Groupを削除できませんでした。もう一度お試しください。");
      setIsDeleteDialogOpen(true);
    } finally {
      setLoading(false);
    }

    if (deleted) {
      navigate("/");
    }
  }

  function clickDeleteUser() {
    setIsMenuOpen(null);
    setDeleteUserError("");
    setIsDeleteUserDialogOpen(true);
  }

  async function confirmDeleteUser() {
    setIsDeleteUserDialogOpen(false);
    setLoading(true);

    let deleted = false;
    try {
      const res = await requests.delete(
        `/api/users/me`,
      );

      if (res.status === 409) {
        setDeleteUserError(
          "共有グループの唯一の管理者であるため削除できません。先に管理者権限を他のメンバーへ移譲してください。",
        );
        setIsDeleteUserDialogOpen(true);
        return;
      }

      if (res.status !== 200) {
        setDeleteUserError("アカウントを削除できませんでした。もう一度お試しください。");
        setIsDeleteUserDialogOpen(true);
        return;
      }

      resetUserState();
      deleted = true;
    } catch (error) {
      console.error("delete user account error", error);
      setDeleteUserError("アカウントを削除できませんでした。もう一度お試しください。");
      setIsDeleteUserDialogOpen(true);
    } finally {
      setLoading(false);
    }

    if (deleted) {
      navigate("/");
    }
  }

  return (
    <>
      <IconButton
        color="inherit"
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          setIsMenuOpen(event.currentTarget);
        }}
        sx={{ position: "absolute", right: 10 }}
      >

        <Tooltip title={`Sign In: ${email}`}>
          <Avatar />
        </Tooltip>

      </IconButton>

      <Menu
        anchorEl={isMenuOpen}
        open={Boolean(isMenuOpen)}
        onClose={() => {
          setIsMenuOpen(null);
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          list: {
            'aria-labelledby': 'basic-button',
          },
        }}
      >

        <MenuItem onClick={clickReload} sx={{ fontSize: "80%" }}>
          リロード
        </MenuItem>
        <MenuItem onClick={clickSignout} sx={{ fontSize: "80%" }}>
          サインアウト
        </MenuItem>
        {canDeleteActiveGroup && (
          <MenuItem onClick={clickDeleteGroup} sx={{ fontSize: "80%", color: "error.main" }}>
            User Groupを削除
          </MenuItem>
        )}
        <MenuItem onClick={clickDeleteUser} sx={{ fontSize: "80%", color: "error.main" }}>
          アカウントを削除
        </MenuItem>

      </Menu>

      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
      >
        <DialogTitle>
          User Groupを削除
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            「{activeGroup?.group_name}」と配下のページをすべて削除します。この操作は取り消せません。削除しますか？
          </DialogContentText>

          {deleteGroupError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteGroupError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setIsDeleteDialogOpen(false)}>
            キャンセル
          </Button>
          <Button color="error" autoFocus onClick={confirmDeleteGroup} disabled={!activeGroup}>
            削除
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isDeleteUserDialogOpen}
        onClose={() => setIsDeleteUserDialogOpen(false)}
      >
        <DialogTitle>
          アカウントを削除
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            アカウントを削除します。自分だけが所属するUser Groupと配下のページは削除され、共有User Groupからは自分のメンバー情報が削除されます。この操作は取り消せません。
          </DialogContentText>

          {deleteUserError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteUserError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setIsDeleteUserDialogOpen(false)}>
            キャンセル
          </Button>
          <Button color="error" autoFocus onClick={confirmDeleteUser}>
            削除
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default Profile;
