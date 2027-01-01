import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { useNavigate } from 'react-router-dom';

import useTreeUpdate from "@/features/tree/use_tree_update";
import { findNode, findParent, getPath } from "@/lib/tree";
import type { Tree } from "@/lib/types";


interface Props {
  tree: Tree;
  nodeId: string;
  currentNodeId: string;
  onClose: () => void;
}

function DeletePageConfirm(props: Props) {
  const navigate = useNavigate();
  const { requestError, refreshFailed, updateTree } = useTreeUpdate();

  async function deletePage() {
    const deletedNodeId = props.nodeId;
    // choose the destination before removing the current node from the tree.
    const nextNodeId = findParent(props.tree, deletedNodeId)?.node_id ?? props.tree.node_id;
    const currentNodeIsDeleted = getPath(props.tree, props.currentNodeId)
      .some((node) => node.node_id === deletedNodeId);

    const updated = await updateTree((requests) => requests.delete(
      `/api/nodes/${deletedNodeId}`,
    ), props.onClose);
    if (updated && currentNodeIsDeleted) navigate(`/node/${nextNodeId}`);
  }

  return (
    <>
      <DialogTitle>
        ページを削除
      </DialogTitle>

      <DialogContent
        sx={{ fontSize: "80%" }}
      >
        「{findNode(props.tree, props.nodeId)?.label}」と配下のページを削除します。よろしいですか？
      </DialogContent>

      {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

      <DialogActions>
        <Button autoFocus onClick={deletePage} disabled={refreshFailed} sx={{ color: "red" }}>OK</Button>
      </DialogActions>
    </>
  );
}

function DeletePageDialog(props: Props & { open: boolean }) {
  return (
    <Dialog onClose={props.onClose} open={props.open}>
      <DeletePageConfirm
        tree={props.tree}
        nodeId={props.nodeId}
        currentNodeId={props.currentNodeId}
        onClose={props.onClose}
      />
    </Dialog>
  );
}

export default DeletePageDialog;
