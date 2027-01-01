import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Box, IconButton, Tooltip } from "@mui/material";
import { TreeItem, type TreeItemProps } from "@mui/x-tree-view/TreeItem";
import { type MouseEvent as ReactMouseEvent, useContext } from "react";

import NodeMenu from "@/features/tree/node_menu";
import { TreeItemActionsContext } from "@/features/tree/tree_item_actions";

export default function TreeItemWithActions(props: TreeItemProps) {
  const actions = useContext(TreeItemActionsContext);
  if (!actions) {
    throw new Error("TreeItemWithActions must be rendered within TreeItemActionsContext");
  }

  function stopPropagation(event: ReactMouseEvent) {
    event.stopPropagation();
  }

  return (
    <TreeItem
      {...props}
      sx={{
        "& > .MuiTreeItem-content": {
          borderRadius: 1,
          minHeight: 36,
          pr: 0.5,
          transition: "background-color 120ms ease-in-out",
        },
        "& > .MuiTreeItem-content:hover": {
          backgroundColor: "action.selected",
        },
        "& > .MuiTreeItem-content.Mui-selected, & > .MuiTreeItem-content.Mui-selected:hover": {
          backgroundColor: "action.selected",
        },
      }}
      label={
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", minWidth: 0 }}>
          <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
            {props.label}
          </Box>
          <Box sx={{ display: "flex", flexShrink: 0 }}>
            <Tooltip title="ページを追加">
              <IconButton
                aria-label="ページを追加"
                size="small"
                onMouseDown={stopPropagation}
                onClick={(event) => {
                  stopPropagation(event);
                  actions.onCreate(props.itemId);
                }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="ページを削除">
              <span>
                <IconButton
                  aria-label="ページを削除"
                  color="error"
                  size="small"
                  disabled={props.itemId === actions.rootNodeId}
                  onMouseDown={stopPropagation}
                  onClick={(event) => {
                    stopPropagation(event);
                    actions.onDelete(props.itemId);
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <NodeMenu
              tree={actions.tree}
              nodeId={props.itemId}
              currentEditorNodeRef={actions.currentEditorNodeRef}
              open={actions.openMenuNodeId === props.itemId}
              onRename={actions.onRename}
              onMove={actions.onMove}
              onMenuOpen={actions.onMenuOpen}
              onMenuClose={actions.onMenuClose}
            />
          </Box>
        </Box>
      }
    />
  );
}

