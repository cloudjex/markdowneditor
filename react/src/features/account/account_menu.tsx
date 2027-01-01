import { Avatar, IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import { useState } from 'react';

import RequestHandler from "@/lib/request_handler";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


function AccountMenu(props: { onOpenSettings: () => void }) {
  const { email, idToken } = userStore();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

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
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            props.onOpenSettings();
          }}
          sx={{ fontSize: "80%" }}
        >
          アカウント設定
        </MenuItem>

      </Menu>
    </>
  );
}

export default AccountMenu;
