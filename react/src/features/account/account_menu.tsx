import { Avatar, IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import { useState } from 'react';

import ChangePasswordDialog from "@/features/account/change_password_dialog";
import DeleteAccountDialog from "@/features/account/delete_account_dialog";
import DeleteGroupDialog from "@/features/account/delete_group_dialog";
import { getActiveGroupId } from "@/features/account/id_token";
import RequestHandler from "@/lib/request_handler";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


function AccountMenu() {
  const { email, idToken, groups } = userStore();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogKind, setDialogKind] = useState<"closed" | "password" | "delete-group" | "delete-account">("closed");

  const activeGroupId = getActiveGroupId(idToken);
  const activeGroup = groups.find((group) => group.group_id === activeGroupId);
  const canDeleteActiveGroup = activeGroup?.users.some(
    (user) => user.email === email && user.role === "admin",
  ) ?? false;

  async function signout() {
    setMenuAnchor(null);

    try {
      await withLoading(() => new RequestHandler(idToken).post(`/api/signout`));
    } catch (error) {
      // Leave the page even if the server could not be reached.
      console.error("signout error", error);
    }

    window.location.href = "/";
  }

  function openDialog(kind: typeof dialogKind) {
    setMenuAnchor(null);
    setDialogKind(kind);
  }

  function closeDialog() {
    setDialogKind("closed");
  }

  return (
    <>
      <IconButton
        color="inherit"
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          setMenuAnchor(event.currentTarget);
        }}
        sx={{ ml: "auto" }}
      >

        <Tooltip title={`Sign In: ${email}`}>
          <Avatar />
        </Tooltip>

      </IconButton>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => {
          setMenuAnchor(null);
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          list: {
            'aria-labelledby': 'basic-button',
          },
        }}
      >

        <MenuItem onClick={signout} sx={{ fontSize: "80%" }}>
          サインアウト
        </MenuItem>
        <MenuItem onClick={() => openDialog("password")} sx={{ fontSize: "80%" }}>
          パスワードを変更
        </MenuItem>
        {canDeleteActiveGroup && (
          <MenuItem onClick={() => openDialog("delete-group")} sx={{ fontSize: "80%", color: "error.main" }}>
            User Groupを削除
          </MenuItem>
        )}
        <MenuItem onClick={() => openDialog("delete-account")} sx={{ fontSize: "80%", color: "error.main" }}>
          アカウントを削除
        </MenuItem>

      </Menu>

      <ChangePasswordDialog open={dialogKind === "password"} onClose={closeDialog} />
      <DeleteGroupDialog open={dialogKind === "delete-group"} group={activeGroup} onClose={closeDialog} />
      <DeleteAccountDialog open={dialogKind === "delete-account"} onClose={closeDialog} />
    </>
  );
}

export default AccountMenu;
