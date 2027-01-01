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

  const parents = getPath(props.tree, props.nodeId).slice(0, -1).map((node) => node.node_id);
  // keep the selected node visible while preserving manually expanded branches.
  const displayedExpanded = [
    ...new Set([props.tree.node_id, ...expandedItems, ...parents]),
  ];

  function getItemId(item: Tree) {
    return item.node_id;
  }

  function expandAll() {
    const expanded: string[] = [];
    const pending = [props.tree];

    while (pending.length > 0) {
      const node = pending.pop();
      if (!node) {
        break;
      }

      if (node.children.length > 0) {
        expanded.push(node.node_id);
        for (const child of node.children) {
          pending.push(child);
        }
      }
    }

    setExpandedItems(expanded);
  }

  return (
    <Box>
      <Button
        size="small"
        startIcon={<UnfoldMoreIcon />}
        onClick={expandAll}
        disabled={props.tree.children.length === 0}
      >
        すべて展開
      </Button>
      <RichTreeView
        items={[props.tree]}
        getItemId={getItemId}
        onItemClick={(_, nodeId) => {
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
