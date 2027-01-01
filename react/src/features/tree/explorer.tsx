import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import { Box, Button } from "@mui/material";
import { RichTreeView } from '@mui/x-tree-view/RichTreeView';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import type { CurrentEditorNodeRef } from "@/features/editor/use_node_text";
import CreatePageDialog from "@/features/tree/create_page_dialog";
import DeletePageDialog from "@/features/tree/delete_page_dialog";
import MovePageDialog from "@/features/tree/move_page_dialog";
import RenamePageDialog from "@/features/tree/rename_page_dialog";
import { type TreeItemActions, TreeItemActionsContext } from "@/features/tree/tree_item_actions";
import TreeItemWithActions from "@/features/tree/tree_item_with_actions";
import { findNode, getPath } from '@/lib/tree';
import type { Tree } from '@/lib/types';


function Explorer(props: { tree: Tree, nodeId: string, currentEditorNodeRef: CurrentEditorNodeRef }) {
  const navigate = useNavigate();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [collapsedForNodeId, setCollapsedForNodeId] = useState<string | null>(null);
  const [openMenuNodeId, setOpenMenuNodeId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<
    | { kind: "create" | "delete" | "move", nodeId: string }
    | { kind: "rename", nodeId: string, text: string }
    | null
  >(null);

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
    tree: props.tree,
    currentEditorNodeRef: props.currentEditorNodeRef,
    openMenuNodeId,
    onCreate: (nodeId) => setDialog({ kind: "create", nodeId }),
    onDelete: (nodeId) => setDialog({ kind: "delete", nodeId }),
    onRename: (nodeId, text) => setDialog({ kind: "rename", nodeId, text }),
    onMove: (nodeId) => setDialog({ kind: "move", nodeId }),
    onMenuOpen: setOpenMenuNodeId,
    onMenuClose: (nodeId) => {
      setOpenMenuNodeId((openNodeId) => openNodeId === nodeId ? null : openNodeId);
    },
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
              if (openMenuNodeId !== null) {
                setOpenMenuNodeId(null);
                return;
              }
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
      <RenamePageDialog
        open={dialog?.kind === "rename"}
        nodeId={dialog?.nodeId ?? ""}
        currentLabel={findNode(props.tree, dialog?.nodeId ?? "")?.label ?? ""}
        text={dialog?.kind === "rename" ? dialog.text : ""}
        onTextSaved={(nodeId, text) => {
          const currentNode = props.currentEditorNodeRef.current;
          if (currentNode.nodeId === nodeId) {
            currentNode.markSaved?.(nodeId, text);
          }
        }}
        onClose={() => setDialog(null)}
      />
      <MovePageDialog
        open={dialog?.kind === "move"}
        tree={props.tree}
        nodeId={dialog?.nodeId ?? ""}
        onClose={() => setDialog(null)}
      />
    </Box>
  );
};

export default Explorer;
