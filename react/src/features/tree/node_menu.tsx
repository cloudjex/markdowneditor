import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Alert, IconButton, Menu, MenuItem, Snackbar, Tooltip } from "@mui/material";
import { type MouseEvent as ReactMouseEvent,useEffect, useState } from "react";

import type { CurrentEditorNodeRef } from "@/features/editor/use_node_text";
import { downloadMarkdown } from "@/lib/download";
import RequestHandler from "@/lib/request_handler";
import { findNode } from "@/lib/tree";
import type { Node, Tree } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from "@/store/user_store";


interface Props {
  tree: Tree;
  nodeId: string;
  currentEditorNodeRef: CurrentEditorNodeRef;
  open: boolean;
  /* eslint-disable no-unused-vars */
  onRename: (nodeId: string, text: string) => void;
  onMove: (nodeId: string) => void;
  onMenuOpen: (nodeId: string) => void;
  onMenuClose: (nodeId: string) => void;
  /* eslint-enable no-unused-vars */
}

function NodeMenu(props: Props) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [actionError, setActionError] = useState(false);
  const { idToken } = userStore();
  const requests = new RequestHandler(idToken);
  const label = findNode(props.tree, props.nodeId)?.label;
  const menuLabel = `${label ?? "ページ"}の操作`;

  useEffect(() => {
    if (!props.open) {
      return;
    }

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const menu = document.querySelector('[role="menu"]');
      if (menu?.contains(target) || menuAnchor?.contains(target)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      props.onMenuClose(props.nodeId);
    }

    document.addEventListener("click", handleOutsideClick, true);
    return () => document.removeEventListener("click", handleOutsideClick, true);
  }, [props.open, props.nodeId, props.onMenuClose, menuAnchor]);

  function stopPropagation(event: ReactMouseEvent) {
    event.stopPropagation();
  }

  function closeMenu() {
    setMenuAnchor(null);
    props.onMenuClose(props.nodeId);
  }

  async function getNodeText() {
    const currentNode = props.currentEditorNodeRef.current;
    if (currentNode.nodeId === props.nodeId && currentNode.isLoaded) {
      return currentNode.text;
    }

    const res = await withLoading(() => requests.get<Node>(`/api/nodes/${props.nodeId}`));
    if (!res.ok) {
      throw new Error("node request failed");
    }
    return res.body.text;
  }

  async function exportNode() {
    closeMenu();
    try {
      const text = await getNodeText();
      downloadMarkdown(`${label ?? "untitled"}.md`, text);
    } catch (error) {
      console.error("node export error", error);
      setActionError(true);
    }
  }

  async function openRename() {
    closeMenu();
    try {
      props.onRename(props.nodeId, await getNodeText());
    } catch (error) {
      console.error("node rename error", error);
      setActionError(true);
    }
  }

  return (
    <>
      <Tooltip title="その他の操作">
        <IconButton
          aria-label={menuLabel}
          size="small"
          onMouseDown={stopPropagation}
          onClick={(event) => {
            stopPropagation(event);
            if (props.open) {
              closeMenu();
            } else {
              props.onMenuOpen(props.nodeId);
              setMenuAnchor(event.currentTarget);
            }
          }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={menuAnchor}
        open={props.open && Boolean(menuAnchor)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ list: { "aria-label": menuLabel } }}
      >
        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={(event) => {
            stopPropagation(event);
            void exportNode();
          }}
        >
          エクスポート
        </MenuItem>
        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={(event) => {
            stopPropagation(event);
            void openRename();
          }}
          disabled={props.nodeId === props.tree.node_id}
        >
          ラベル更新
        </MenuItem>
        <MenuItem
          sx={{ fontSize: "80%" }}
          onClick={(event) => {
            stopPropagation(event);
            closeMenu();
            props.onMove(props.nodeId);
          }}
          disabled={props.nodeId === props.tree.node_id}
        >
          ページ移動
        </MenuItem>
      </Menu>

      <Snackbar open={actionError} autoHideDuration={6000} onClose={() => setActionError(false)}>
        <Alert severity="error" onClose={() => setActionError(false)}>
          ページを読み込めませんでした。もう一度お試しください。
        </Alert>
      </Snackbar>
    </>
  );
}

export default NodeMenu;
