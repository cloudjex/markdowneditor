import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import { RichTreeView } from '@mui/x-tree-view/RichTreeView';
import { TreeItem, type TreeItemProps } from "@mui/x-tree-view/TreeItem";
import { createContext, useContext, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { useNavigate } from "react-router-dom";

import CreatePageDialog from "@/features/tree/create_page_dialog";
import DeletePageDialog from "@/features/tree/delete_page_dialog";
import { getPath } from '@/lib/tree';
import type { Tree } from '@/lib/types';


interface TreeItemActions {
  rootNodeId: string;
  /* eslint-disable no-unused-vars */
  onCreate: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
  /* eslint-enable no-unused-vars */
}

const TreeItemActionsContext = createContext<TreeItemActions | null>(null);

function TreeItemWithActions(props: TreeItemProps) {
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
          </Box>
        </Box>
      }
    />
  );
}


function Explorer(props: { tree: Tree, nodeId: string }) {
  const navigate = useNavigate();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [collapsedForNodeId, setCollapsedForNodeId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ kind: "create" | "delete", nodeId: string } | null>(null);

  const parents = getPath(props.tree, props.nodeId).slice(0, -1).map((node) => node.node_id);
  if (collapsedForNodeId !== null && collapsedForNodeId !== props.nodeId) {
    setCollapsedForNodeId(null);
  }

  // Keep the root open, and reveal the selected node unless the user collapsed the tree.
  const displayedExpanded = [...new Set([
    props.tree.node_id,
    ...expandedItems,
    ...(collapsedForNodeId === props.nodeId ? [] : parents),
  ])];

  const expandableItems: string[] = [];
  const pending = [...props.tree.children];
  while (pending.length > 0) {
    const node = pending.pop();
    if (!node) {
      break;
    }

    if (node.children.length > 0) {
      expandableItems.push(node.node_id);
      for (const child of node.children) {
        pending.push(child);
      }
    }
  }
  const expandedSet = new Set(displayedExpanded);
  const allExpanded = expandableItems.length > 0 && expandableItems.every((id) => expandedSet.has(id));

  function getItemId(item: Tree) {
    return item.node_id;
  }

  function toggleAll() {
    if (allExpanded) {
      setCollapsedForNodeId(props.nodeId);
      setExpandedItems([]);
    } else {
      setCollapsedForNodeId(null);
      setExpandedItems(expandableItems);
    }
  }

  const actions: TreeItemActions = {
    rootNodeId: props.tree.node_id,
    onCreate: (nodeId) => setDialog({ kind: "create", nodeId }),
    onDelete: (nodeId) => setDialog({ kind: "delete", nodeId }),
  };

  return (
    <Box>
      <Button
        size="small"
        startIcon={allExpanded ? <UnfoldLessIcon /> : <UnfoldMoreIcon />}
        onClick={toggleAll}
        disabled={expandableItems.length === 0}
      >
        {allExpanded ? "すべて閉じる" : "すべて展開"}
      </Button>
      <TreeItemActionsContext.Provider value={actions}>
        <Box sx={{ mt: 1, p: 1, border: "1px solid", borderColor: "divider", borderRadius: 2, backgroundColor: "action.hover" }}>
          <RichTreeView
            items={[props.tree]}
            getItemId={getItemId}
            slots={{ item: TreeItemWithActions }}
            onItemClick={(_, nodeId) => {
              setCollapsedForNodeId(null);
              navigate(`/node/${nodeId}`);
            }}
            selectedItems={props.nodeId}
            expandedItems={displayedExpanded}
            onExpandedItemsChange={(_, ids) => setExpandedItems(ids)}
          />
        </Box>
      </TreeItemActionsContext.Provider>
      <CreatePageDialog
        open={dialog?.kind === "create"}
        tree={props.tree}
        nodeId={dialog?.nodeId ?? ""}
        onClose={() => setDialog(null)}
      />
      <DeletePageDialog
        open={dialog?.kind === "delete"}
        tree={props.tree}
        nodeId={dialog?.nodeId ?? ""}
        currentNodeId={props.nodeId}
        onClose={() => setDialog(null)}
      />
    </Box>
  );
};

export default Explorer;
