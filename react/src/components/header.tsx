import { AppBar, Toolbar, Typography } from '@mui/material';

import AccountMenu from '@/features/account/account_menu';
import Sidebar from '@/features/tree/sidebar';
import type { Tree } from "@/lib/types";


function Header(props: { tree?: Tree, nodeId?: string, onOpenSettings?: () => void }) {
  return (
    <AppBar
      position="static"
      color="inherit"
      elevation={0}
      sx={{ backgroundColor: "#fff", borderBottom: "1px solid", borderColor: "divider" }}
    >
      <Toolbar>

        {props.tree && props.nodeId &&
          <Sidebar tree={props.tree} nodeId={props.nodeId} />
        }

        <Typography
          variant="h6"
          sx={{ fontWeight: 700, letterSpacing: -0.5, color: "text.primary" }}
        >
          cloudjex.com
        </Typography>

        {props.tree && props.nodeId && props.onOpenSettings &&
          <AccountMenu onOpenSettings={props.onOpenSettings} />
        }

      </Toolbar>
    </AppBar>
  );

}

export default Header;
