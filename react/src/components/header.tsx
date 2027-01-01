import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { AppBar, Box, Button, Toolbar, Tooltip, Typography } from '@mui/material';

import AccountMenu from '@/features/account/account_menu';
import Sidebar from '@/features/tree/sidebar';
import type { Tree } from "@/lib/types";


function Header(props: { tree?: Tree, nodeId?: string, onOpenSettings?: () => void, showInformation?: boolean }) {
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

        {props.showInformation !== false && (
          <Tooltip title="Information（新しいタブで開く）">
            <Button
              component="a"
              href="/information"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Information（新しいタブで開く）"
              sx={{ ml: props.tree && props.nodeId && props.onOpenSettings ? 1 : "auto", minWidth: 0, textTransform: "none" }}
            >
              <InfoOutlinedIcon />
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" }, ml: 0.5 }}>Information</Box>
            </Button>
          </Tooltip>
        )}

      </Toolbar>
    </AppBar>
  );

}

export default Header;
