import MoreVertIcon from '@mui/icons-material/MoreVert';
import { IconButton, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';

import MovePageDialog from '@/features/tree/move_page_dialog';
import RenamePageDialog from '@/features/tree/rename_page_dialog';
import { downloadMarkdown } from '@/lib/download';
import { findNode } from '@/lib/tree';
import type { Tree } from '@/lib/types';


function PageMenu(props: {
  tree: Tree,
  nodeId: string,
  text: string,
  /* eslint-disable no-unused-vars */
  onTextSaved: (nodeId: string, text: string) => void,
  /* eslint-enable no-unused-vars */
}) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogKind, setDialogKind] = useState<"closed" | "rename" | "move">("closed");
  const label = findNode(props.tree, props.nodeId)?.label;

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
        aria-label="その他の操作"
        size="small"
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          setMenuAnchor(event.currentTarget);
        }}
      >
        <MoreVertIcon />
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

        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={() => {
            downloadMarkdown(`${label ?? "untitled"}.md`, props.text);
            setMenuAnchor(null);
          }}
        >
          エクスポート
        </MenuItem>
        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={() => openDialog("rename")}
          disabled={props.nodeId === props.tree.node_id}
        >
          ラベル更新
        </MenuItem>
        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={() => openDialog("move")}
          disabled={props.nodeId === props.tree.node_id}
        >
          ページ移動
        </MenuItem>

      </Menu>

      <RenamePageDialog
        open={dialogKind === "rename"}
        nodeId={props.nodeId}
        currentLabel={label ?? ""}
        text={props.text}
        onTextSaved={props.onTextSaved}
        onClose={closeDialog}
      />
      <MovePageDialog
        open={dialogKind === "move"}
        tree={props.tree}
        nodeId={props.nodeId}
        onClose={closeDialog}
      />
    </>
  );
}

export default PageMenu;
