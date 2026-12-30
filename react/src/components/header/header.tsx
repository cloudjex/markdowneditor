import { AppBar, Toolbar, Typography } from '@mui/material';

import Profile from '@/components/header/profile';
import Sidebar from '@/components/side_bar/sidebar';
import type { Tree } from "@/lib/types";


function Header(props: { tree?: Tree, nodeId?: string }) {
  return (
    <AppBar
      position="static"
      color="inherit"
      elevation={0}
      sx={{ backgroundColor: "#fff", borderBottom: "1px solid", borderColor: "divider" }}
    >
      <Toolbar style={{ display: "flex" }}>

        {props.tree && props.nodeId &&
          <Sidebar tree={props.tree} nodeId={props.nodeId} />
        }

        <Typography
          variant="h6"
          sx={{ fontWeight: 700, letterSpacing: -0.5, color: "text.primary" }}
        >
          cloudjex.com
        </Typography>

        {props.tree && props.nodeId &&
          <Profile />
        }

      </Toolbar>
    </AppBar>
  );

}

export default Header;
