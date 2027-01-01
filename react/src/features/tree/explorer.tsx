import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import { Box, Button } from "@mui/material";
import { RichTreeView } from '@mui/x-tree-view/RichTreeView';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import { getPath } from '@/lib/tree';
import type { Tree } from '@/lib/types';


function Explorer(props: { tree: Tree, nodeId: string }) {
  const navigate = useNavigate();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [collapsedForNodeId, setCollapsedForNodeId] = useState<string | null>(null);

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
      <RichTreeView
        items={[props.tree]}
        getItemId={getItemId}
        onItemClick={(_, nodeId) => {
          setCollapsedForNodeId(null);
          navigate(`/node/${nodeId}`);
        }}
        selectedItems={props.nodeId}
        expandedItems={displayedExpanded}
        onExpandedItemsChange={(_, ids) => setExpandedItems(ids)}
      />
    </Box>
  );
};

export default Explorer;
