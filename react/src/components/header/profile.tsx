import {
  Alert, Avatar, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Menu, MenuItem, Snackbar, TextField, Tooltip
} from "@mui/material";
import { useState } from 'react';
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import RequestHandler from "@/lib/request_handler";
import type { Group, Tree, UpdatePasswordForm } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function getActiveGroupId(idToken: string): string | null {
  const encodedPayload = idToken.split(".")[1];
  if (!encodedPayload) {
    return null;
  }

  try {
    // decode the base64url payload for display; this does not verify the token.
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
  const [reloadError, setReloadError] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteGroupError, setDeleteGroupError] = useState("");
  const [isUpdatePasswordDialogOpen, setIsUpdatePasswordDialogOpen] = useState(false);
  const [updatePasswordError, setUpdatePasswordError] = useState("");
  const [updatePasswordSuccess, setUpdatePasswordSuccess] = useState("");
  const [isDeleteUserDialogOpen, setIsDeleteUserDialogOpen] = useState(false);
  const [deleteUserError, setDeleteUserError] = useState("");
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    getValues: getPasswordValues,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<UpdatePasswordForm>();

  const requests = new RequestHandler(idToken);
  const activeGroupId = getActiveGroupId(idToken);
  const activeGroup = groups.find((group) => group.group_id === activeGroupId);
  const canDeleteActiveGroup = activeGroup?.users.some(
    (user) => user.email === email && user.role === "admin",
  ) ?? false;

  async function clickReload() {
    setIsMenuOpen(null);
    setLoading(true);
    setReloadError(false);

    try {
      const res = await requests.get<Tree>(
        `/api/tree`,
      );
      if (!res.ok) {
        throw new Error("tree request failed");
      }

      setTree(res.body);
      window.location.reload();

    } catch (error) {
      console.error("tree reload error", error);
      setReloadError(true);

    } finally {
      setLoading(false);
    }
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

  function clickUpdatePassword() {
    setIsMenuOpen(null);
    setUpdatePasswordError("");
    setUpdatePasswordSuccess("");
    resetPasswordForm();
    setIsUpdatePasswordDialogOpen(true);
  }

  async function updatePassword(data: UpdatePasswordForm) {
    setUpdatePasswordError("");
    setUpdatePasswordSuccess("");
    setLoading(true);

    try {
      const res = await requests.put<{ result: string }>(
        `/api/users/me/password`,
        {
          old_password: data.oldPassword,
          new_password: data.newPassword,
        },
      );

      if (res.status !== 200) {
        setUpdatePasswordError(
          res.status === 401
            ? "現在のパスワードが正しくありません。"
            : "パスワードを変更できませんでした。もう一度お試しください。",
        );
        return;
      }

      resetPasswordForm();
      setUpdatePasswordSuccess("パスワードを変更しました。");
    } catch (error) {
      console.error("update password error", error);
      setUpdatePasswordError("パスワードを変更できませんでした。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  }

  async function confirmDeleteGroup() {
    if (!activeGroup) {
      setDeleteGroupError("ログイン中のUser Groupが見つかりません。");
      return;
    }

    setDeleteGroupError("");
    setLoading(true);

    let deleted = false;
    try {
      const res = await requests.delete<Group>(
        `/api/groups/${activeGroup.group_id}`,
      );

      if (res.status !== 200) {
        setDeleteGroupError("User Groupを削除できませんでした。もう一度お試しください。");
        return;
      }

      setGroups(groups.filter((group) => group.group_id !== activeGroup.group_id));
      setIsDeleteDialogOpen(false);
      deleted = true;
    } catch (error) {
      console.error("delete user group error", error);
      setDeleteGroupError("User Groupを削除できませんでした。もう一度お試しください。");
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
    setDeleteUserError("");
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
        return;
      }

      if (res.status !== 200) {
        setDeleteUserError("アカウントを削除できませんでした。もう一度お試しください。");
        return;
      }

      resetUserState();
      setIsDeleteUserDialogOpen(false);
      deleted = true;
    } catch (error) {
      console.error("delete user account error", error);
      setDeleteUserError("アカウントを削除できませんでした。もう一度お試しください。");
    } finally {
      setLoading(false);
    }

    if (deleted) {
      navigate("/");
    }
  }

  return (
    <>
      <Snackbar open={reloadError} autoHideDuration={6000} onClose={() => setReloadError(false)}>
        <Alert severity="error" onClose={() => setReloadError(false)}>
          ページ一覧を更新できませんでした。
        </Alert>
      </Snackbar>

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
        <MenuItem onClick={clickUpdatePassword} sx={{ fontSize: "80%" }}>
          パスワードを変更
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
        open={isUpdatePasswordDialogOpen}
        onClose={() => setIsUpdatePasswordDialogOpen(false)}
      >
        <form onSubmit={handlePasswordSubmit(updatePassword)}>
          <DialogTitle>
            パスワードを変更
          </DialogTitle>

          <DialogContent>
            <TextField
              label="現在のパスワード"
              type="password"
              autoComplete="current-password"
              fullWidth
              margin="normal"
              {...registerPassword("oldPassword", {
                required: "現在のパスワードを入力してください",
                minLength: { value: 4, message: "4文字以上で入力してください" },
              })}
              error={!!passwordErrors.oldPassword}
              helperText={passwordErrors.oldPassword?.message}
            />
            <TextField
              label="新しいパスワード"
              type="password"
              autoComplete="new-password"
              fullWidth
              margin="normal"
              {...registerPassword("newPassword", {
                required: "新しいパスワードを入力してください",
                minLength: { value: 4, message: "4文字以上で入力してください" },
              })}
              error={!!passwordErrors.newPassword}
              helperText={passwordErrors.newPassword?.message}
            />
            <TextField
              label="新しいパスワード（確認用）"
              type="password"
              autoComplete="new-password"
              fullWidth
              margin="normal"
              {...registerPassword("newPasswordConfirm", {
                required: "新しいパスワード（確認用）を入力してください",
                validate: (value) =>
                  value === getPasswordValues("newPassword") || "パスワードが一致しません",
              })}
              error={!!passwordErrors.newPasswordConfirm}
              helperText={passwordErrors.newPasswordConfirm?.message}
            />

            {updatePasswordError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {updatePasswordError}
              </Alert>
            )}
            {updatePasswordSuccess && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {updatePasswordSuccess}
              </Alert>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setIsUpdatePasswordDialogOpen(false)}>
              閉じる
            </Button>
            <Button type="submit" autoFocus disabled={isPasswordSubmitting}>
              変更
            </Button>
          </DialogActions>
        </form>
      </Dialog>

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
